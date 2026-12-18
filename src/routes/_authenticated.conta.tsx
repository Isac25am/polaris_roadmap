import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, updateProfile } from "@/lib/profile.functions";
import { VESTIBULARES, resolveVestibularKey } from "@/lib/vestibulares";
import { CONQUISTAS, conquistasGanhas, type Atividade } from "@/lib/conquistas";
import {
  aplicar,
  gravarConta,
  hojeLocal,
  lerConta,
  lerLocal,
  PADRAO,
  type DadosConta,
  type Preferencias,
} from "@/lib/preferencias";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/auth/password-field";
import { traduzirErroAuth, senhaValida, MIN_PASSWORD_LENGTH } from "@/lib/auth-errors";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/conta")({
  head: () => ({
    meta: [
      { title: "Meu perfil — Polaris Roadmap" },
      { name: "description", content: "Seus dados, preferências e conquistas." },
      { property: "og:title", content: "Meu perfil — Polaris Roadmap" },
      { property: "og:description", content: "Seus dados, preferências e conquistas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Conta,
});

function Conta() {
  const { user } = useAuth();
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirma, setConfirma] = useState("");
  const [busy, setBusy] = useState(false);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    if (!senhaValida(nova))
      return void toast.error(
        `A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      );
    if (nova !== confirma) return void toast.error("As senhas não coincidem.");
    setBusy(true);
    // Confere a senha atual de verdade, sem depender de uma configuração do projeto
    // (sem ela, o campo "senha atual" seria apenas decorativo).
    const email = user?.email;
    if (!email) {
      setBusy(false);
      return void toast.error("Não consegui identificar sua conta. Saia e entre novamente.");
    }
    const { error: reauthError } = await supabase.auth.signInWithPassword({
      email,
      password: atual,
    });
    if (reauthError) {
      setBusy(false);
      const incorreta =
        reauthError.code === "invalid_credentials" || /invalid login/i.test(reauthError.message);
      return void toast.error(incorreta ? "Senha atual incorreta." : traduzirErroAuth(reauthError));
    }
    const { error } = await supabase.auth.updateUser({ password: nova, current_password: atual });
    setBusy(false);
    if (error) return void toast.error(traduzirErroAuth(error));
    toast.success("Senha alterada com sucesso!");
    setAtual("");
    setNova("");
    setConfirma("");
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Meu perfil</h1>
      <p className="mt-2 text-muted-foreground">
        Conectado como <strong translate="no">{user?.email}</strong>
      </p>

      <Conquistas />
      <DadosDeEstudo />
      <Aparencia />

      <section className="mt-6 rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">Alterar senha</h2>
        <form onSubmit={handle} className="mt-4 space-y-4">
          <PasswordField id="ct-atual" label="Senha atual" value={atual} onChange={setAtual} />
          <PasswordField
            id="ct-nova"
            label="Nova senha"
            value={nova}
            onChange={setNova}
            showStrength
            autoComplete="new-password"
          />
          <PasswordField
            id="ct-conf"
            label="Confirme a nova senha"
            value={confirma}
            onChange={setConfirma}
            autoComplete="new-password"
          />
          {confirma && nova !== confirma && (
            <p className="text-sm text-destructive">As senhas não coincidem.</p>
          )}
          <Button
            type="submit"
            disabled={busy || !atual || !senhaValida(nova) || nova !== confirma}
          >
            {busy ? "Salvando..." : "Salvar nova senha"}
          </Button>
        </form>
      </section>
    </div>
  );
}

/** Conta o que o aluno já fez, direto do banco (cada um só enxerga os próprios registros). */
async function carregarAtividade() {
  const linhas = () => ({ count: "exact" as const, head: true });
  const [blocos, revisoes, questoes, acertos] = await Promise.all([
    supabase.from("study_blocks").select("id", linhas()).eq("concluido", true),
    supabase
      .from("study_blocks")
      .select("id", linhas())
      .eq("concluido", true)
      .eq("tipo", "revisao"),
    supabase.from("question_attempts").select("id", linhas()),
    supabase.from("question_attempts").select("id", linhas()).eq("acertou", true),
  ]);
  const erro = blocos.error ?? revisoes.error ?? questoes.error ?? acertos.error;
  if (erro) throw erro;
  const conta = await lerConta();
  const atividade: Atividade = {
    blocos: blocos.count ?? 0,
    revisoes: revisoes.count ?? 0,
    questoes: questoes.count ?? 0,
    acertos: acertos.count ?? 0,
    redacoes: conta.redacoes ?? 0,
    melhorRedacao: conta.melhorRedacao ?? 0,
    diasUsados: conta.uso?.total ?? 1,
    recorde: conta.uso?.recorde ?? 1,
  };
  const ganhas = conquistasGanhas(atividade, conta.conquistas ?? {}, hojeLocal());
  if (Object.keys(ganhas).length > Object.keys(conta.conquistas ?? {}).length) {
    await gravarConta({ conquistas: ganhas });
  }
  return { atividade, ganhas, sequencia: conta.uso?.sequencia ?? 1 };
}

function Conquistas() {
  const { user } = useAuth();
  const { data, isError, refetch } = useQuery({
    queryKey: ["conquistas", user?.id],
    queryFn: carregarAtividade,
    enabled: !!user,
    staleTime: 0,
  });

  return (
    <section className="mt-8 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-semibold">Conquistas</h2>
      {isError ? (
        <div className="mt-3">
          <p className="text-sm">Não consegui carregar seu perfil agora.</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : !data ? (
        <p className="mt-3 text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(
              [
                ["dias seguidos", data.sequencia],
                ["dias de uso", data.atividade.diasUsados],
                ["blocos concluídos", data.atividade.blocos],
                ["questões respondidas", data.atividade.questoes],
                ["redações corrigidas", data.atividade.redacoes],
              ] as const
            ).map(([rotulo, valor]) => (
              <div key={rotulo} className="rounded-lg bg-muted p-3">
                <dd className="text-2xl font-bold">{valor}</dd>
                <dt className="text-xs text-muted-foreground">{rotulo}</dt>
              </div>
            ))}
          </dl>
          <ul className="lista-escalonada mt-5 grid gap-3 sm:grid-cols-2">
            {CONQUISTAS.map((c) => {
              const ganha = !!data.ganhas[c.id];
              return (
                <li
                  key={c.id}
                  className={`flex gap-3 rounded-lg border p-3 ${ganha ? "border-forest" : "border-border"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`text-2xl ${ganha ? "" : "opacity-30 grayscale"}`}
                  >
                    {c.icone}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">{c.descricao}</p>
                    <p className="mt-1 text-xs font-medium">
                      {ganha ? (
                        <span className="text-forest">Conquistada</span>
                      ) : (
                        `${Math.min(data.atividade[c.campo], c.meta)}/${c.meta}`
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

function DadosDeEstudo() {
  const buscar = useServerFn(getProfile);
  const salvar = useServerFn(updateProfile);
  const qc = useQueryClient();
  const { data: perfil } = useQuery({ queryKey: ["profile"], queryFn: () => buscar() });
  const [nome, setNome] = useState("");
  const [vestibulares, setVestibulares] = useState<string[]>([]);
  const [horas, setHoras] = useState(3);
  const [dias, setDias] = useState(5);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    setNome(perfil.nome ?? "");
    setVestibulares(
      ((perfil.vestibulares as string[] | null) ?? []).map((k) => resolveVestibularKey(k) ?? k),
    );
    setHoras(Number(perfil.horas_dia ?? 3));
    setDias(perfil.dias_semana ?? 5);
  }, [perfil]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await salvar({
        data: { nome: nome.trim(), vestibulares, horas_dia: horas, dias_semana: dias },
      });
      await qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Dados salvos!");
    } catch {
      toast.error("Não consegui salvar agora. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-semibold">Meus dados de estudo</h2>
      <form onSubmit={enviar} className="mt-4 space-y-4">
        <div>
          <Label htmlFor="pf-nome">Seu nome</Label>
          <Input
            id="pf-nome"
            required
            maxLength={120}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-4">
          {Object.values(VESTIBULARES).map((v) => (
            <label key={v.key} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={vestibulares.includes(v.key)}
                onCheckedChange={(marcado) =>
                  setVestibulares((l) => (marcado ? [...l, v.key] : l.filter((x) => x !== v.key)))
                }
              />
              {v.nome}
            </label>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pf-horas">Horas por dia</Label>
            <Input
              id="pf-horas"
              type="number"
              min={2}
              max={4}
              step={0.5}
              required
              value={horas}
              onChange={(e) => setHoras(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="pf-dias">Dias por semana</Label>
            <Input
              id="pf-dias"
              type="number"
              min={1}
              max={7}
              step={1}
              required
              value={dias}
              onChange={(e) => setDias(Number(e.target.value))}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          As mudanças de horas e dias valem na próxima vez que você regenerar o cronograma.
        </p>
        <Button
          type="submit"
          disabled={busy || !perfil || !nome.trim() || vestibulares.length === 0}
        >
          {busy ? "Salvando..." : "Salvar dados"}
        </Button>
      </form>
    </section>
  );
}

function Aparencia() {
  const { user } = useAuth();
  const salvas = (user?.user_metadata as DadosConta | undefined)?.preferencias;
  const [p, setP] = useState<Preferencias>(() => (salvas ? { ...PADRAO, ...salvas } : lerLocal()));

  async function mudar(parte: Partial<Preferencias>) {
    const nova = { ...p, ...parte };
    setP(nova);
    aplicar(nova);
    try {
      await gravarConta({ preferencias: nova });
      // Recarregar garante que a tela inteira apareça no idioma novo.
      if (parte.idioma) window.location.reload();
    } catch {
      toast.error("Não consegui salvar agora. Tente novamente.");
    }
  }

  const opcoes = [
    [
      "escuro",
      "Tema escuro",
      p.tema === "escuro",
      (v: boolean) => mudar({ tema: v ? "escuro" : "claro" }),
    ],
    ["grande", "Texto maior", p.textoGrande, (v: boolean) => mudar({ textoGrande: v })],
    ["animacoes", "Reduzir animações", p.semAnimacoes, (v: boolean) => mudar({ semAnimacoes: v })],
  ] as const;

  return (
    <section className="mt-6 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-semibold">Aparência e idioma</h2>
      <Label htmlFor="pf-idioma" className="mt-4 block">
        Idioma do site
      </Label>
      <select
        id="pf-idioma"
        translate="no"
        value={p.idioma}
        onChange={(e) => mudar({ idioma: e.target.value as Preferencias["idioma"] })}
        className="mt-1 h-10 rounded-md border border-input bg-surface px-3 text-sm"
      >
        <option value="pt">Português</option>
        <option value="en">English</option>
        <option value="es">Español</option>
      </select>
      <p className="mt-1 text-xs text-muted-foreground">
        Aulas, questões, redação e correção continuam em português, como nas provas.
      </p>
      <div className="mt-4 space-y-3">
        {opcoes.map(([id, rotulo, marcado, alterar]) => (
          <label key={id} className="flex items-center gap-3 text-sm">
            <Checkbox checked={marcado} onCheckedChange={(v) => alterar(!!v)} />
            {rotulo}
          </label>
        ))}
      </div>
    </section>
  );
}
