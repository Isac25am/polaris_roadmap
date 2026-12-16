import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { gerarComFallback, mensagemSegura } from "./ai-gateway.server";
import { guiaDaBanca } from "./ai-prompts";
import { sanitizarConteudoGerado } from "./generated-content";

export const getStudyBlock = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ planItemId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: item, error } = await context.supabase
      .from("study_blocks")
      .select("*")
      .eq("id", data.planItemId)
      .eq("user_id", context.userId)
      .single();
    if (error || !item) throw new Error("Tópico não encontrado.");
    return item;
  });

type Bloco = {
  vestibular: string;
  materia: string;
  topico: string;
  tipo: string;
  passada: number | null;
  duracao_min: number;
  descricao: string | null;
};

const REGRAS_SAIDA = `REGRAS DE SAÍDA: responda SOMENTE com o texto em markdown válido, em português. Não use JSON, não use blocos de código, não escreva introdução ("Claro", "Aqui está") nem comentários sobre estas instruções. Fórmulas em LaTeX entre $...$. Respostas escondidas ficam em <details><summary>Resposta</summary>...</details>.`;

function contexto(item: Bloco) {
  return `CONTEXTO: vestibular ${item.vestibular}; matéria ${item.materia}; tópico ${item.topico}; ${
    item.tipo === "revisao" ? `bloco de REVISÃO (${item.passada}ª passada)` : "bloco de ESTUDO inicial"
  }; duração ${item.duracao_min} min; observações: ${item.descricao ?? "—"}.
GUIA DA BANCA (siga o estilo de cobrança):
${guiaDaBanca(item.vestibular)}`;
}

function promptAula(item: Bloco) {
  return `Você é um dos melhores professores particulares do Brasil. Escreva a AULA GUIADA (400 a 600 palavras, direta e sem enrolação).
${contexto(item)}

Estrutura obrigatória (use estes títulos "##"):
## 🎯 O que você vai dominar (3 objetivos mensuráveis)
## ⏱️ Como usar estes ${item.duracao_min} minutos (blocos curtos, com ao menos uma pausa de 5 min)
## 📖 A ideia central (explicação intuitiva com uma analogia)
## 🧠 Conceitos-chave (termos em **negrito**, 1 frase cada)
## ✍️ Do exemplo resolvido ao exercício sozinho
- Exemplo 1 resolvido por completo (justifique cada passo); Exercício 2 com dica de uma linha (resolução em <details>); Exercício 3 sem apoio (gabarito em <details>).
## 🔁 Active Recall (4 perguntas; respostas em <details>)
## 💡 Resumo em 3 pontos
${item.tipo === "revisao" ? "Por ser revisão, comece pelas perguntas de recuperação ativa e seja mais conciso.\n" : ""}${REGRAS_SAIDA}`;
}

function promptApostila(item: Bloco) {
  return `Você é um dos melhores professores particulares do Brasil. Escreva a APOSTILA APROFUNDADA (600 a 800 palavras, densa e objetiva).
${contexto(item)}

Estrutura obrigatória (use estes títulos "##"):
## 📚 Visão geral e por que cai (como esta banca costuma cobrar)
## 🧩 Teoria completa (subseções "###"; regras e fórmulas em > citação)
## 🛠️ 2 exemplos resolvidos (do fácil ao difícil, cada um com a armadilha típica)
## ⚠️ Erros comuns (5 itens com a correção ao lado)
## 🔗 Conexões com outros tópicos (2 a 3)
## 📅 Quando revisar (1, 3, 7, 14 e 30 dias)
## ✅ Checklist de domínio (5 itens "- [ ] Sei explicar ...")
${REGRAS_SAIDA}`;
}

async function gerarTexto(prompt: string): Promise<string> {
  const { text } = await gerarComFallback({ prompt, maxOutputTokens: 2600 });
  const limpo = sanitizarConteudoGerado(text, ["aulaMarkdown", "apostilaMarkdown"]);
  if (limpo.length < 200) throw new Error("Conteúdo gerado inválido.");
  return limpo;
}

export const getOrGenerateLesson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ planItemId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: item, error: itErr } = await supabase
      .from("study_blocks")
      .select("*")
      .eq("id", data.planItemId)
      .eq("user_id", userId)
      .single();
    if (itErr || !item) throw new Error("Tópico não encontrado.");

    const { data: existing } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("plan_item_id", item.id)
      .maybeSingle();
    if (existing?.aula_markdown && existing?.apostila_markdown) {
      return { session: existing, item };
    }

    // Aula e apostila em PARALELO: o tempo total é o da mais lenta (máx. 15 s), e o que
    // já existir no banco não é gerado de novo.
    const [aulaR, apostilaR] = await Promise.allSettled([
      existing?.aula_markdown ? Promise.resolve(existing.aula_markdown) : gerarTexto(promptAula(item)),
      existing?.apostila_markdown ? Promise.resolve(existing.apostila_markdown) : gerarTexto(promptApostila(item)),
    ]);
    const aula = aulaR.status === "fulfilled" ? aulaR.value : null;
    const apostila = apostilaR.status === "fulfilled" ? apostilaR.value : null;

    if (!aula && !apostila) {
      const motivo = aulaR.status === "rejected" ? aulaR.reason : undefined;
      console.error("Falha ao gerar aula", motivo);
      throw new Error(mensagemSegura(motivo, "Não consegui montar a aula agora. Tente novamente em alguns segundos."));
    }

    // Salva o que deu certo (mesmo parcial); o que faltou é gerado na próxima tentativa.
    const { data: saved, error: sErr } = await supabase
      .from("study_sessions")
      .upsert(
        { user_id: userId, plan_item_id: item.id, aula_markdown: aula, apostila_markdown: apostila },
        { onConflict: "plan_item_id" },
      )
      .select()
      .single();
    if (sErr) { console.error(sErr); throw new Error("Falha ao acessar seus dados."); }

    return { session: saved, item };
  });
