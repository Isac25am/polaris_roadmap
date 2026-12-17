import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { lerTopicos, montarPlano, type Topico } from "./plano";
import { gerarComFallback } from "./ai-gateway.server";

const LIMITE_PLANO_MS = 15_000;
import { guiaDaBanca } from "./ai-prompts";
import { getVestibular, proximaVestibularInfo, diasRestantes } from "./vestibulares";

// Revisão espaçada: intervalos crescentes (em dias). Tópicos com muitos erros voltam antes (fator abaixo).
const REVISION_INTERVALS_DAYS = [3, 7, 14, 30, 60];

function todayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}
function addDaysIso(days: number, base?: Date) {
  const d = base ? new Date(base) : new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const getCycleQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const today = todayIso();
    const in7 = addDaysIso(7);

    const { data: profile } = await supabase
      .from("profiles")
      .select("vestibulares, horas_dia, dias_semana")
      .eq("id", userId)
      .single();

    // Blocos pendentes até daqui 7 dias (cronograma visível)
    const { data: semana, error: eS } = await supabase
      .from("study_blocks")
      .select("*")
      .eq("user_id", userId)
      .eq("concluido", false)
      .lte("disponivel_em", in7)
      .order("disponivel_em", { ascending: true })
      .order("ordem", { ascending: true });
    if (eS) {
      console.error(eS);
      throw new Error("Falha ao acessar seus dados.");
    }

    // Revisões/blocos no futuro além de 7 dias
    const { data: futuros, error: eF } = await supabase
      .from("study_blocks")
      .select("*")
      .eq("user_id", userId)
      .eq("concluido", false)
      .gt("disponivel_em", in7)
      .order("disponivel_em", { ascending: true })
      .limit(30);
    if (eF) {
      console.error(eF);
      throw new Error("Falha ao acessar seus dados.");
    }

    // Totais para Jornada
    const { data: todos, error: eT } = await supabase
      .from("study_blocks")
      .select("duracao_min, concluido, disponivel_em")
      .eq("user_id", userId);
    // Erro aqui NÃO pode virar total = 0: a tela interpretaria como "sem cronograma" e ofereceria gerar de novo.
    if (eT) {
      console.error(eT);
      throw new Error("Falha ao acessar seus dados.");
    }

    const total = todos?.length ?? 0;
    const feitos = todos?.filter((b) => b.concluido).length ?? 0;
    const minutosTotais = todos?.reduce((s, b) => s + (b.duracao_min ?? 0), 0) ?? 0;
    const minutosFeitos =
      todos?.filter((b) => b.concluido).reduce((s, b) => s + (b.duracao_min ?? 0), 0) ?? 0;

    // Próximos marcos: revisões + redação + simulado nos próximos 30 dias
    const horizonteIso = addDaysIso(30);
    const { data: marcosRaw } = await supabase
      .from("study_blocks")
      .select("id, materia, topico, tipo, passada, disponivel_em")
      .eq("user_id", userId)
      .eq("concluido", false)
      .gte("disponivel_em", today)
      .lte("disponivel_em", horizonteIso)
      .order("disponivel_em", { ascending: true });

    const marcos = (marcosRaw ?? [])
      .filter((b) => b.tipo === "revisao" || /reda|simulad/i.test(b.materia + b.topico))
      .slice(0, 4);

    const vestibulares = (profile?.vestibulares as string[] | null) ?? [];
    const proximo = proximaVestibularInfo(vestibulares);

    return {
      hoje: (semana ?? []).filter((b) => b.disponivel_em <= today),
      semana: semana ?? [],
      futuros: futuros ?? [],
      total,
      feitos,
      minutosTotais,
      minutosFeitos,
      marcos,
      proximaProva: proximo
        ? {
            key: proximo.key,
            nome: proximo.nome,
            dataProva: proximo.dataProva,
            dataConfirmada: proximo.dataConfirmada,
            diasRestantes: diasRestantes(proximo.dataProva),
          }
        : null,
    };
  });

export const generateCycle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { data: profile, error: pErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (pErr) {
      console.error(pErr);
      throw new Error("Falha ao acessar seus dados.");
    }
    if (!profile) throw new Error("Perfil não encontrado");

    const vestibulares = [...((profile.vestibulares as string[] | null) ?? [])];
    if (vestibulares.length === 0) vestibulares.push("ENEM_2027");

    const proxima = proximaVestibularInfo(vestibulares);
    const diasAteProva = proxima ? Math.max(7, diasRestantes(proxima.dataProva)) : 60;
    const horizonDays = Math.min(28, diasAteProva); // gera plano detalhado das próximas 4 semanas (regenerável)

    const { data: attempts } = await supabase
      .from("question_attempts")
      .select("materia, topico, acertou")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(200);

    const erros: Record<string, number> = {};
    const acertos: Record<string, number> = {};
    for (const a of attempts ?? []) {
      const k = `${a.materia} — ${a.topico}`;
      if (a.acertou) acertos[k] = (acertos[k] ?? 0) + 1;
      else erros[k] = (erros[k] ?? 0) + 1;
    }
    const fracos = Object.entries(erros)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([t]) => t);
    const fortes = Object.entries(acertos)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([t]) => t);

    const autoavaliacao = (profile.autoavaliacao as Record<string, number>) ?? {};
    const guias = vestibulares.map((v) => `=== ${v} ===\n${guiaDaBanca(v)}`).join("\n\n");

    // MVP: cronograma RACIONAL — 2 a 4h/dia, 3-4 blocos, 30-60 min cada.
    const horasDiaRaw = Number(profile.horas_dia) || 3;
    const horasDia = Math.max(2, Math.min(4, horasDiaRaw));
    const diasSemana = Number(profile.dias_semana) || 6;
    const minutosPorDia = Math.round(horasDia * 60); // 120 a 240 min
    const blocosPorDia = Math.max(3, Math.min(4, Math.round(minutosPorDia / 50)));

    // A IA só sugere tópicos (resposta curta). Se ela falhar ou demorar, o cronograma sai do mesmo jeito.
    let sugeridos: Topico[] = [];
    try {
      const prompt = `Você é tutor de vestibular. Sugira 24 tópicos específicos, em ordem de prioridade, para um aluno de ${vestibulares.map((v) => getVestibular(v)?.nome ?? v).join(", ")}, a ${diasAteProva} dias da prova.
Erros recentes: ${fracos.join("; ") || "sem histórico"}. Já domina: ${fortes.join("; ") || "nada registrado"}.
${vestibulares.map(guiaDaBanca).join("\n")}
Matérias permitidas (use exatamente estes nomes): Matemática, Linguagens e Códigos, Ciências da Natureza, Ciências Humanas, Redação.
Responda SOMENTE com JSON: {"topicos":[{"materia":"","topico":"","descricao":"ação de estudo em até 20 palavras"}]}`;
      const resposta = await gerarComFallback(
        { prompt, maxOutputTokens: 8000 },
        {
          limiteMs: LIMITE_PLANO_MS,
          validar: (r) => {
            if (lerTopicos(r.text).length === 0) throw new Error("Tópicos inválidos.");
          },
        },
      );
      sugeridos = lerTopicos(resposta.text);
    } catch (err) {
      console.warn("Cronograma montado sem sugestões da IA", err);
    }

    const blocos = montarPlano({
      vestibulares,
      horizonte: horizonDays,
      diasSemana,
      minutosPorDia,
      autoavaliacao,
      fracos,
      sugeridos,
    });

    // O novo plano é montado em memória ANTES de qualquer alteração no banco.
    const baseDate = new Date();
    baseDate.setHours(0, 0, 0, 0);
    const ordens = new Map<number, number>();
    const rows = blocos.map((b) => {
      const ord = ordens.get(b.diaIndice) ?? 0;
      ordens.set(b.diaIndice, ord + 1);
      return {
        user_id: userId,
        ordem: b.diaIndice * 100 + ord,
        tipo: "estudo",
        passada: 0,
        vestibular: b.vestibular,
        materia: b.materia,
        topico: b.topico,
        descricao: b.descricao,
        duracao_min: b.duracaoMin,
        disponivel_em: addDaysIso(b.diaIndice, baseDate),
      };
    });

    // Blocos de estudo pendentes do plano atual. Blocos concluídos e revisões agendadas nunca são apagados.
    const { data: antigos, error: aErr } = await supabase
      .from("study_blocks")
      .select("id")
      .eq("user_id", userId)
      .eq("concluido", false)
      .eq("tipo", "estudo");
    if (aErr) {
      console.error(aErr);
      throw new Error("Falha ao acessar seus dados.");
    }

    // Insere o plano novo primeiro: se falhar, o plano atual continua como estava.
    const { error: insErr } = await supabase.from("study_blocks").insert(rows);
    if (insErr) {
      console.error(insErr);
      throw new Error("Falha ao acessar seus dados.");
    }

    // Só então remove os blocos pendentes antigos (em lotes, para não estourar o tamanho da URL).
    const idsAntigos = (antigos ?? []).map((b) => b.id);
    for (let i = 0; i < idsAntigos.length; i += 50) {
      const { error: dErr } = await supabase
        .from("study_blocks")
        .delete()
        .eq("user_id", userId)
        .in("id", idsAntigos.slice(i, i + 50));
      if (dErr) {
        console.error("Falha ao remover blocos antigos", dErr);
        throw new Error(
          "O novo cronograma foi criado, mas alguns blocos antigos não foram removidos. Atualize a página.",
        );
      }
    }

    return { ok: true, total: rows.length, dias: horizonDays };
  });

export const markBlockDone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ blockId: z.string().uuid(), concluido: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: bloco, error: bErr } = await supabase
      .from("study_blocks")
      .select("*")
      .eq("id", data.blockId)
      .eq("user_id", userId)
      .single();
    if (bErr || !bloco) throw new Error("Bloco não encontrado.");

    const { error: uErr } = await supabase
      .from("study_blocks")
      .update({
        concluido: data.concluido,
        concluido_em: data.concluido ? new Date().toISOString() : null,
      })
      .eq("id", bloco.id)
      .eq("user_id", userId);
    if (uErr) {
      console.error(uErr);
      throw new Error("Falha ao acessar seus dados.");
    }

    if (!data.concluido) return { ok: true, revisaoAgendada: null };

    const proximaPassada = bloco.passada + 1;
    if (proximaPassada > REVISION_INTERVALS_DAYS.length) {
      return { ok: true, revisaoAgendada: null };
    }

    const { data: tentativas } = await supabase
      .from("question_attempts")
      .select("acertou, created_at")
      .eq("user_id", userId)
      .eq("materia", bloco.materia)
      .eq("topico", bloco.topico)
      .order("created_at", { ascending: false })
      .limit(15);

    let factor = 1.0;
    if (tentativas && tentativas.length >= 3) {
      const taxa = tentativas.filter((t) => t.acertou).length / tentativas.length;
      if (taxa >= 0.8) factor = 1.3;
      else if (taxa < 0.5) factor = 0.6;
    }

    const intervaloBase = REVISION_INTERVALS_DAYS[proximaPassada - 1];
    const intervaloAjustado = Math.max(1, Math.round((intervaloBase ?? 1) * factor));
    const disponivelEm = addDaysIso(intervaloAjustado);

    const origemId = bloco.origem_block_id ?? bloco.id;

    // Marcar, desmarcar e marcar de novo não pode criar revisões duplicadas.
    const { data: jaExiste } = await supabase
      .from("study_blocks")
      .select("id, disponivel_em")
      .eq("user_id", userId)
      .eq("origem_block_id", origemId)
      .eq("passada", proximaPassada)
      .limit(1);
    if (jaExiste && jaExiste.length > 0) {
      return {
        ok: true,
        revisaoAgendada: { passada: proximaPassada, disponivelEm: jaExiste[0]!.disponivel_em },
      };
    }

    const { error: rErr } = await supabase.from("study_blocks").insert({
      user_id: userId,
      ordem: bloco.ordem,
      tipo: "revisao",
      origem_block_id: origemId,
      passada: proximaPassada,
      vestibular: bloco.vestibular,
      materia: bloco.materia,
      topico: bloco.topico,
      descricao: `Revisão ativa (${proximaPassada}ª passada) — sem reler a matéria, explique o conceito em voz alta, refaça 10 questões de cabeça e só então confira a apostila. Faça 10 min de pausa real ao final.`,
      duracao_min: bloco.duracao_min,
      disponivel_em: disponivelEm,
    });
    if (rErr) {
      console.error(rErr);
      throw new Error("Falha ao acessar seus dados.");
    }

    return { ok: true, revisaoAgendada: { passada: proximaPassada, disponivelEm } };
  });
