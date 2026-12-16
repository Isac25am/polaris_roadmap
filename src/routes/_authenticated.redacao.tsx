import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpenCheck, ExternalLink, FileText, Info, LoaderCircle, PenLine, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { corrigirRedacao, gerarTextosApoio } from "@/lib/redacao.functions";
import { getProfile } from "@/lib/profile.functions";
import {
  BANCAS_REDACAO, CRITERIOS, linkProva, TEMAS_REDACAO, bancaDoVestibular,
  type BancaRedacao, type CorrecaoRedacao, type TemaRedacao,
} from "@/lib/redacao";
import { MarkdownGerado } from "@/components/generated-markdown";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/redacao")({
  head: () => ({
    meta: [
      { title: "Redação — Polaris Roadmap" },
      { name: "description", content: "Treine com temas de redações anteriores de várias bancas e receba correção por competência." },
    ],
  }),
  component: Redacao,
});

type Etapa = "escolher" | "ler" | "escrever";

function Redacao() {
  const corrigir = useServerFn(corrigirRedacao);
  const fetchProfile = useServerFn(getProfile);
  const perfilQ = useQuery({ queryKey: ["profile"], queryFn: () => fetchProfile() });

  const [banca, setBanca] = useState<BancaRedacao>("ENEM");
  const [bancaDefinida, setBancaDefinida] = useState(false);
  const [temaId, setTemaId] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("escolher");
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<CorrecaoRedacao | null>(null);

  // Abre já na banca escolhida pelo aluno no cadastro (sem sobrescrever uma escolha manual).
  useEffect(() => {
    if (bancaDefinida || !perfilQ.data) return;
    const v = (perfilQ.data as { vestibulares?: string[] | null }).vestibulares?.[0];
    setBanca(bancaDoVestibular(v));
    setBancaDefinida(true);
  }, [perfilQ.data, bancaDefinida]);

  const tema = TEMAS_REDACAO.find((t) => t.id === temaId) ?? null;
  const temas = useMemo(() => TEMAS_REDACAO.filter((t) => t.banca === banca), [banca]);

  const mut = useMutation({
    mutationFn: () => corrigir({ data: { temaId: temaId ?? "", texto } }),
    onSuccess: setResultado,
    onError: (e) => toast.error(e instanceof Error && e.message && e.message.length < 140 ? e.message : "Não consegui corrigir sua redação agora. Seu texto continua na tela; tente novamente."),
  });

  function escolher(t: TemaRedacao) {
    setTemaId(t.id); setEtapa("ler"); setTexto(""); setResultado(null); mut.reset();
  }
  function voltar() {
    if (texto.trim() && !window.confirm("Voltar para a lista apaga o texto que você escreveu. Continuar?")) return;
    setTemaId(null); setEtapa("escolher"); setTexto(""); setResultado(null); mut.reset();
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest"><PenLine className="h-4 w-4" /> Laboratório de escrita</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Redação</h1>
        <p className="mt-2 text-muted-foreground">Escolha um tema de redações anteriores, leia a proposta, escreva e receba a correção por competência.</p>
      </header>

      {etapa === "escolher" || !tema ? (
        <Escolher banca={banca} onBanca={setBanca} temas={temas} onEscolher={escolher} bancaDoAluno={bancaDoVestibular((perfilQ.data as { vestibulares?: string[] | null } | null | undefined)?.vestibulares?.[0])} />
      ) : (
        <>
          <button onClick={voltar} className="mt-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Trocar de tema</button>
          <Proposta tema={tema} aberta={etapa === "ler"} />
          {etapa === "ler" ? (
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setEtapa("escrever")}><PenLine className="mr-2 h-4 w-4" /> Li a proposta — começar a escrever</Button>
            </div>
          ) : (
            <>
              <Editor tema={tema} texto={texto} setTexto={setTexto} pendente={mut.isPending} temResultado={!!resultado} onEnviar={() => { setResultado(null); mut.mutate(); }} erro={mut.isError} />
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

function Escolher({ banca, onBanca, temas, onEscolher, bancaDoAluno }: {
  banca: BancaRedacao; onBanca: (b: BancaRedacao) => void; temas: TemaRedacao[]; onEscolher: (t: TemaRedacao) => void; bancaDoAluno: BancaRedacao;
}) {
  return (
    <section className="mt-8" aria-labelledby="titulo-escolher">
      <h2 id="titulo-escolher" className="text-lg font-bold">1. Escolha a banca e o tema</h2>
      <div role="tablist" aria-label="Banca" className="mt-3 flex flex-wrap gap-2">
        {BANCAS_REDACAO.map((b) => (
          <button key={b} role="tab" aria-selected={b === banca} onClick={() => onBanca(b)}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${b === banca ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:bg-muted"}`}>
            {b}{b === bancaDoAluno && <span className="ml-1.5 text-xs font-normal opacity-80">· sua banca</span>}
          </button>
        ))}
      </div>
      <ul key={banca} className="lista-escalonada mt-5 grid gap-3 sm:grid-cols-2">
        {temas.map((t) => (
          <li key={t.id}>
            <button onClick={() => onEscolher(t)} className="cartao-interativo h-full w-full rounded-xl border border-border bg-surface p-4 text-left hover:border-primary hover:bg-muted/50">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{t.banca} {t.ano}</p>
              <p className="mt-1 font-semibold leading-snug">{t.titulo}</p>
              {t.materialBase && <p className="mt-1 text-xs text-muted-foreground">Obra-base: {t.materialBase}</p>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Proposta({ tema, aberta }: { tema: TemaRedacao; aberta: boolean }) {
  const apoio = useServerFn(gerarTextosApoio);
  const apoioM = useMutation({
    mutationFn: () => apoio({ data: { temaId: tema.id } }),
    onError: (e) => toast.error(e instanceof Error && e.message.length < 140 ? e.message : "Não consegui gerar os textos de apoio agora."),
  });
  const temOficiais = !!tema.textos?.length;

  return (
    <section className="mt-4 rounded-2xl border border-border bg-surface p-6" aria-labelledby="titulo-proposta">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tema.banca} {tema.ano} · Proposta</p>
      <h2 id="titulo-proposta" className="mt-2 text-xl font-bold leading-snug">{tema.titulo}</h2>
      {tema.materialBase && <p className="mt-2 text-sm text-muted-foreground">Obra-base: {tema.materialBase}</p>}
      <p className="mt-3 text-sm leading-relaxed">{tema.orientacao}</p>

      <details open={aberta} className="mt-5 rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-semibold">Textos motivadores</summary>
        <div className="mt-4 space-y-4">
          {temOficiais ? tema.textos!.map((t) => (
            <article key={t.rotulo} className="rounded-lg bg-muted/50 p-4">
              <h3 className="text-sm font-bold">{t.rotulo}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{t.conteudo}</p>
              {t.fonte && <p className="mt-2 text-xs text-muted-foreground">Fonte: {t.fonte}</p>}
            </article>
          )) : (
            <div className="flex items-start gap-3 rounded-lg border border-deep-blue/20 bg-soft-blue p-4 text-sm">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-deep-blue" />
              <p>Os textos motivadores originais desta edição estão na prova oficial. Abra o material abaixo e leia tudo antes de escrever.</p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {linkProva(tema) && (
              <a href={linkProva(tema)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                <FileText className="h-4 w-4" /> Prova oficial com os textos <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <a href={tema.fonteUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted">
              {tema.provaUrl ? "Página da edição" : "Ver proposta e textos desta edição"} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-sm font-semibold">Quer um material de apoio na hora?</p>
            <p className="mt-1 text-xs text-muted-foreground">A IA escreve uma coletânea <strong>inédita</strong> sobre o tema, só para treino. <strong>Não são os textos da prova oficial.</strong></p>
            <Button variant="outline" size="sm" className="mt-3" disabled={apoioM.isPending} onClick={() => apoioM.mutate()}>
              {apoioM.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {apoioM.data ? "Gerar outra coletânea" : "Gerar textos de apoio (IA)"}
            </Button>
            {apoioM.isPending && <Skeleton className="mt-3 h-24 w-full" />}
            {apoioM.data && !apoioM.isPending && (
              <div className="transicao-conteudo mt-4 space-y-3">
                {apoioM.data.textos.map((t) => (
                  <article key={t.rotulo} className="rounded-lg border border-dashed border-border p-4">
                    <h3 className="text-sm font-bold">{t.rotulo} <span className="font-normal text-muted-foreground">· gerado por IA, para treino</span></h3>
                    <div className="mt-2 text-sm leading-relaxed"><MarkdownGerado texto={t.conteudo} /></div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </details>
    </section>
  );
}

function Editor({ tema, texto, setTexto, pendente, temResultado, onEnviar, erro }: {
  tema: TemaRedacao; texto: string; setTexto: (t: string) => void; pendente: boolean; temResultado: boolean; onEnviar: () => void; erro: boolean;
}) {
  const caracteres = texto.trim().length;
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  return (
    <section className="mt-6 rounded-2xl border border-border bg-surface p-6" aria-labelledby="titulo-editor">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Label htmlFor="texto-redacao" id="titulo-editor" className="text-lg font-bold">2. Sua redação — {tema.banca} {tema.ano}</Label>
          <p className="mt-1 text-xs text-muted-foreground">O texto e o resultado ficam somente nesta tela e são apagados ao sair ou atualizar.</p>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">{palavras} palavras · {caracteres} caracteres</p>
      </div>
      <Textarea id="texto-redacao" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva aqui sua redação completa…" className="mt-4 min-h-80 resize-y leading-7" maxLength={25_000} disabled={pendente} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Escreva pelo menos 80 caracteres. A correção leva até 35 segundos.</p>
        <Button disabled={caracteres < 80 || pendente} onClick={onEnviar}>
          {pendente ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          {pendente ? "Corrigindo sua redação…" : temResultado ? "Corrigir novamente" : "Corrigir com IA"}
        </Button>
      </div>
      {erro && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível concluir a correção. Tente novamente.</p>}
    </section>
  );
}

function CarregandoCorrecao() {
  return (
    <section role="status" className="mt-6 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-2 text-sm font-medium"><LoaderCircle className="h-4 w-4 animate-spin text-forest" /> Avaliando cada competência…</div>
      <Skeleton className="mt-5 h-24 w-full rounded-xl" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
    </section>
  );
}

function ResultadoCorrecao({ resultado }: { resultado: CorrecaoRedacao }) {
  const regras = CRITERIOS[resultado.banca];
  const [montado, setMontado] = useState(false);
  const secaoRef = useRef<HTMLElement>(null);
  useEffect(() => { secaoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, []);
  useEffect(() => { const id = requestAnimationFrame(() => setMontado(true)); return () => cancelAnimationFrame(id); }, []);
  return (
    <section ref={secaoRef} className="transicao-conteudo mt-6 space-y-6" aria-labelledby="titulo-resultado">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest"><BookOpenCheck className="h-5 w-5" /> Correção pelos critérios da banca {resultado.banca}</div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
          <div>
            <h2 id="titulo-resultado" className="text-2xl font-bold">Sua nota estimada</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{resultado.aviso}</p>
          </div>
          <p className="text-4xl font-bold tracking-tight text-deep-blue">
            {resultado.total}<span className="text-base font-medium text-muted-foreground"> / {resultado.escalaTotal}</span>
          </p>
        </div>
        <div className="lista-escalonada mt-5 space-y-4">
          {resultado.criterios.map((c) => (
            <article key={c.nome} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{c.nome}</h3>
                <span className="rounded-full bg-soft-blue px-3 py-1 text-sm font-bold text-deep-blue">{c.nota}/{c.max}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true"><div className="barra-nota h-full rounded-full bg-forest" style={{ width: montado ? `${(c.nota / c.max) * 100}%` : "0%" }} /></div>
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
        {itens.map((item, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" /><span>{item}</span></li>)}
      </ul>
    </article>
  );
}
