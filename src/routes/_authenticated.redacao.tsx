import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpenCheck,
  ExternalLink,
  FileText,
  LoaderCircle,
  PenLine,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { contarTexto, MINIMOS } from "@/lib/contagem";
import { registrarRedacao } from "@/lib/preferencias";
import { corrigirRedacao } from "@/lib/redacao.functions";
import {
  CRITERIOS,
  linkProva,
  TEMAS_REDACAO,
  type CorrecaoRedacao,
  type TemaRedacao,
} from "@/lib/redacao";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/redacao")({
  head: () => ({
    meta: [
      { title: "Redação — Polaris Roadmap" },
      {
        name: "description",
        content:
          "Treine com temas de redações anteriores do ENEM e receba correção por competência.",
      },
    ],
  }),
  component: Redacao,
});

type Etapa = "escolher" | "ler" | "escrever";

function Redacao() {
  const corrigir = useServerFn(corrigirRedacao);
  const [temaId, setTemaId] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("escolher");
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<CorrecaoRedacao | null>(null);

  const tema = TEMAS_REDACAO.find((t) => t.id === temaId) ?? null;

  const mut = useMutation({
    mutationFn: () => corrigir({ data: { temaId: temaId ?? "", texto } }),
    // Se a conexão cair ou a IA falhar, tenta de novo sozinho antes de avisar o aluno.
    retry: 2,
    retryDelay: (tentativa) => 2000 * (tentativa + 1),
    onSuccess: (r) => {
      setResultado(r);
      void registrarRedacao(r.total);
    },
    onError: (e) =>
      toast.error(
        e instanceof Error && e.message && e.message.length < 140
          ? e.message
          : "Não consegui corrigir sua redação agora. Seu texto continua na tela; tente novamente.",
      ),
  });

  function escolher(t: TemaRedacao) {
    setTemaId(t.id);
    setEtapa("ler");
    setTexto("");
    setResultado(null);
    mut.reset();
  }
  function voltar() {
    if (
      texto.trim() &&
      !window.confirm("Voltar para a lista apaga o texto que você escreveu. Continuar?")
    )
      return;
    setTemaId(null);
    setEtapa("escolher");
    setTexto("");
    setResultado(null);
    mut.reset();
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <PenLine className="h-4 w-4" /> Laboratório de escrita
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Redação</h1>
        <p className="mt-2 text-muted-foreground">
          Escolha um tema de redações anteriores do ENEM, leia a proposta, escreva e receba a
          correção por competência.
        </p>
      </header>

      {etapa === "escolher" || !tema ? (
        <Escolher onEscolher={escolher} />
      ) : (
        <>
          <button
            onClick={voltar}
            className="mt-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Trocar de tema
          </button>
          <Proposta tema={tema} aberta={etapa === "ler"} />
          {etapa === "ler" ? (
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setEtapa("escrever")}>
                <PenLine className="mr-2 h-4 w-4" /> Li a proposta — começar a escrever
              </Button>
            </div>
          ) : (
            <>
              <Editor
                tema={tema}
                texto={texto}
                setTexto={setTexto}
                pendente={mut.isPending}
                temResultado={!!resultado}
                onEnviar={() => {
                  setResultado(null);
                  mut.mutate();
                }}
                erro={mut.isError}
              />
              <div aria-live="polite" aria-busy={mut.isPending}>
                {mut.isPending && <CarregandoCorrecao />}
                {resultado && !mut.isPending && <ResultadoCorrecao resultado={resultado} />}
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}

function Escolher({ onEscolher }: { onEscolher: (t: TemaRedacao) => void }) {
  return (
    <section className="mt-8" aria-labelledby="titulo-escolher">
      <h2 id="titulo-escolher" className="text-lg font-bold">
        1. Escolha o tema
      </h2>
      <ul className="lista-escalonada mt-5 grid gap-3 sm:grid-cols-2">
        {TEMAS_REDACAO.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => onEscolher(t)}
              className="cartao-interativo h-full w-full rounded-xl border border-border bg-surface p-4 text-left hover:border-primary hover:bg-muted/50"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t.banca} {t.ano}
              </p>
              <p className="mt-1 font-semibold leading-snug">{t.titulo}</p>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Proposta({ tema, aberta }: { tema: TemaRedacao; aberta: boolean }) {
  return (
    <section
      className="mt-4 rounded-2xl border border-border bg-surface p-6"
      aria-labelledby="titulo-proposta"
    >
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        {tema.banca} {tema.ano} · Proposta
      </p>
      <h2 id="titulo-proposta" className="mt-2 text-xl font-bold leading-snug">
        {tema.titulo}
      </h2>
      <p className="mt-3 text-sm leading-relaxed">{tema.orientacao}</p>

      <details open={aberta} className="mt-5 rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-semibold">Textos motivadores</summary>
        <p className="mt-3 text-sm">
          Estão na prova oficial do ENEM, na página {tema.provaPagina} do PDF. Leia tudo antes de
          escrever.
        </p>
        <a
          href={linkProva(tema)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <FileText className="h-4 w-4" /> Abrir os textos na prova (pág. {tema.provaPagina}){" "}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </details>
    </section>
  );
}

const ROTULOS = {
  caracteres: "Caracteres",
  palavras: "Palavras",
  paragrafos: "Parágrafos",
  frases: "Frases",
} as const;

/** Vermelho até atingir o mínimo, verde a partir dele. Fica visível enquanto o aluno rola a tela. */
function Contador({ contagem }: { contagem: ReturnType<typeof contarTexto> }) {
  return (
    <dl className="sticky top-0 z-10 mt-4 grid grid-cols-2 gap-2 bg-surface py-2 sm:grid-cols-4">
      {(Object.keys(ROTULOS) as Array<keyof typeof ROTULOS>).map((k) => {
        const ok = contagem[k] >= MINIMOS[k];
        return (
          <div
            key={k}
            className={`rounded-lg border px-3 py-2 ${ok ? "border-green-700 text-green-700" : "border-red-600 text-red-600"}`}
          >
            <dt className="text-xs font-medium">{ROTULOS[k]}</dt>
            <dd className="text-lg font-bold">
              {contagem[k]}
              <span className="ml-1 text-xs font-normal">
                {ok ? "✓ mínimo atingido" : `/ mín. ${MINIMOS[k]}`}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Editor({
  tema,
  texto,
  setTexto,
  pendente,
  temResultado,
  onEnviar,
  erro,
}: {
  tema: TemaRedacao;
  texto: string;
  setTexto: (t: string) => void;
  pendente: boolean;
  temResultado: boolean;
  onEnviar: () => void;
  erro: boolean;
}) {
  const contagem = contarTexto(texto);
  const caracteres = contagem.caracteres;
  return (
    <section
      className="mt-6 rounded-2xl border border-border bg-surface p-6"
      aria-labelledby="titulo-editor"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Label htmlFor="texto-redacao" id="titulo-editor" className="text-lg font-bold">
            2. Sua redação — {tema.banca} {tema.ano}
          </Label>
          <p className="mt-1 text-xs text-muted-foreground">
            O texto e o resultado ficam somente nesta tela e são apagados ao sair ou atualizar.
          </p>
        </div>
      </div>
      <Contador contagem={contagem} />
      <Textarea
        id="texto-redacao"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Escreva aqui sua redação completa…"
        className="mt-4 min-h-80 resize-y leading-7"
        maxLength={25_000}
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Escreva pelo menos 80 caracteres. A correção costuma levar até 35 segundos; se precisar, o
          site tenta de novo sozinho.
        </p>
        <Button disabled={caracteres < 80 || pendente} onClick={onEnviar}>
          {pendente ? (
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          {pendente
            ? "Corrigindo sua redação…"
            : temResultado
              ? "Corrigir novamente"
              : "Corrigir com IA"}
        </Button>
      </div>
      {erro && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Não foi possível concluir a correção. Tente novamente.
        </p>
      )}
    </section>
  );
}

function CarregandoCorrecao() {
  return (
    <section role="status" className="mt-6 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-2 text-sm font-medium">
        <LoaderCircle className="h-4 w-4 animate-spin text-forest" /> Avaliando cada competência…
      </div>
      <Skeleton className="mt-5 h-24 w-full rounded-xl" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    </section>
  );
}

function ResultadoCorrecao({ resultado }: { resultado: CorrecaoRedacao }) {
  const regras = CRITERIOS[resultado.banca];
  const [montado, setMontado] = useState(false);
  const secaoRef = useRef<HTMLElement>(null);
  useEffect(() => {
    secaoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <section
      ref={secaoRef}
      className="transicao-conteudo mt-6 space-y-6"
      aria-labelledby="titulo-resultado"
    >
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <BookOpenCheck className="h-5 w-5" /> Correção pelos critérios da banca {resultado.banca}
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
          <div>
            <h2 id="titulo-resultado" className="text-2xl font-bold">
              Sua nota estimada
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{resultado.aviso}</p>
          </div>
          <p className="text-4xl font-bold tracking-tight text-deep-blue">
            {resultado.total}
            <span className="text-base font-medium text-muted-foreground">
              {" "}
              / {resultado.escalaTotal}
            </span>
          </p>
        </div>
        <div className="lista-escalonada mt-5 space-y-4">
          {resultado.criterios.map((c) => (
            <article key={c.nome} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{c.nome}</h3>
                <span className="rounded-full bg-soft-blue px-3 py-1 text-sm font-bold text-deep-blue">
                  {c.nota}/{c.max}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className="barra-nota h-full rounded-full bg-forest"
                  style={{ width: montado ? `${(c.nota / c.max) * 100}%` : "0%" }}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.analise}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">{regras.regrasZero}</p>
      </div>
      <div className="lista-escalonada grid gap-4 md:grid-cols-3">
        <FeedbackLista titulo="O que você acertou" itens={resultado.pontosFortes} />
        <FeedbackLista titulo="Pontos a melhorar" itens={resultado.pontosMelhorar} />
        <FeedbackLista titulo="Próximos passos" itens={resultado.proximosPassos} />
      </div>
    </section>
  );
}

function FeedbackLista({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-bold">{titulo}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
        {itens.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
