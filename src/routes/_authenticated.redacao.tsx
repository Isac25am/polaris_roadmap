import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { BookOpenCheck, ExternalLink, FileText, Info, LoaderCircle, PenLine, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { corrigirRedacao } from "@/lib/redacao.functions";
import { TEMAS_REDACAO, type CorrecaoRedacao } from "@/lib/redacao";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/redacao")({
  head: () => ({
    meta: [
      { title: "Redação — Polaris Roadmap" },
      { name: "description", content: "Pratique temas oficiais do ENEM e da UERJ e receba feedback pedagógico de IA." },
      { property: "og:title", content: "Redação — Polaris Roadmap" },
      { property: "og:description", content: "Temas oficiais e feedback pedagógico para ENEM e UERJ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Redacao,
});

function Redacao() {
  const corrigir = useServerFn(corrigirRedacao);
  const [temaId, setTemaId] = useState(TEMAS_REDACAO[0]?.id ?? "");
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<CorrecaoRedacao | null>(null);
  const tema = TEMAS_REDACAO.find((item) => item.id === temaId) ?? TEMAS_REDACAO[0];

  const mut = useMutation({
    mutationFn: () => corrigir({ data: { temaId, texto } }),
    onSuccess: setResultado,
    onError: () => toast.error("Não consegui corrigir sua redação agora. Seu texto continua na tela; tente novamente."),
  });

  if (!tema) return null;
  const caracteres = texto.trim().length;
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest"><PenLine className="h-4 w-4" /> Laboratório de escrita</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Redação</h1>
        <p className="mt-2 text-muted-foreground">Escolha uma proposta oficial, escreva seu texto e receba uma devolutiva pedagógica.</p>
      </header>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-deep-blue/20 bg-soft-blue p-4 text-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-deep-blue" />
        <p><strong>Feedback pedagógico de IA, não nota oficial.</strong> A avaliação ajuda a orientar seus estudos e pode conter erros. Confronte-a com professores e materiais das bancas.</p>
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-6" aria-labelledby="titulo-proposta">
        <div className="grid gap-2">
          <Label htmlFor="tema-redacao">Tema da proposta</Label>
          <select
            id="tema-redacao"
            value={temaId}
            disabled={mut.isPending}
            onChange={(event) => { setTemaId(event.target.value); setResultado(null); mut.reset(); }}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <optgroup label="ENEM">
              {TEMAS_REDACAO.filter((item) => item.banca === "ENEM").map((item) => <option key={item.id} value={item.id}>ENEM {item.ano} — {item.titulo}</option>)}
            </optgroup>
            <optgroup label="UERJ">
              {TEMAS_REDACAO.filter((item) => item.banca === "UERJ").map((item) => <option key={item.id} value={item.id}>UERJ {item.ano} — {item.titulo}</option>)}
            </optgroup>
          </select>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tema.banca} {tema.ano} · Proposta oficial</p>
          <h2 id="titulo-proposta" className="mt-2 text-xl font-bold leading-snug">{tema.titulo}</h2>
          {tema.materialBase && <p className="mt-2 text-sm text-muted-foreground">Obra-base: {tema.materialBase}</p>}
          <p className="mt-3 text-sm leading-relaxed">{tema.orientacao}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={tema.provaUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              <FileText className="h-4 w-4" /> Abrir prova oficial com todos os textos <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a href={tema.fonteUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-muted">
              Página oficial da edição <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Leia no PDF oficial a proposta completa e toda a coletânea/textos motivadores antes de escrever.</p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-6" aria-labelledby="titulo-editor">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <Label htmlFor="texto-redacao" id="titulo-editor" className="text-lg font-bold">Sua redação</Label>
            <p className="mt-1 text-xs text-muted-foreground">O texto e o resultado ficam somente nesta tela e são apagados ao sair ou atualizar.</p>
          </div>
          <p className="text-xs text-muted-foreground" aria-live="polite">{palavras} palavras · {caracteres} caracteres</p>
        </div>
        <Textarea
          id="texto-redacao"
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          placeholder="Cole ou escreva aqui sua redação completa…"
          className="mt-4 min-h-80 resize-y leading-7"
          maxLength={25_000}
          disabled={mut.isPending}
          aria-describedby="ajuda-redacao"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p id="ajuda-redacao" className="text-xs text-muted-foreground">Escreva pelo menos 80 caracteres para enviar.</p>
          <Button disabled={caracteres < 80 || mut.isPending} onClick={() => { setResultado(null); mut.mutate(); }}>
            {mut.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {mut.isPending ? "Analisando sua redação…" : resultado ? "Corrigir novamente" : "Corrigir com IA"}
          </Button>
        </div>
        {mut.isError && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível concluir a correção. Revise sua conexão e tente novamente.</p>}
      </section>

      <div aria-live="polite" aria-busy={mut.isPending}>
        {mut.isPending && <CarregandoCorrecao />}
        {resultado && !mut.isPending && <ResultadoCorrecao resultado={resultado} />}
      </div>
    </main>
  );
}

function CarregandoCorrecao() {
  return (
    <section role="status" className="mt-6 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-2 text-sm font-medium"><LoaderCircle className="h-4 w-4 animate-spin text-forest" /> Lendo argumentos, organização e linguagem…</div>
      <Skeleton className="mt-5 h-24 w-full rounded-xl" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
    </section>
  );
}

function ResultadoCorrecao({ resultado }: { resultado: CorrecaoRedacao }) {
  return (
    <section className="transicao-conteudo mt-6 space-y-6" aria-labelledby="titulo-resultado">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest"><BookOpenCheck className="h-5 w-5" /> Devolutiva pedagógica</div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
          <div>
            <h2 id="titulo-resultado" className="text-2xl font-bold">Sua estimativa</h2>
            <p className="mt-1 text-sm text-muted-foreground">Resultado gerado por IA; não é nota oficial da banca.</p>
          </div>
          <p className="text-4xl font-bold tracking-tight text-deep-blue">
            {resultado.banca === "ENEM" ? resultado.total : resultado.notaGlobal.toLocaleString("pt-BR")}
            <span className="text-base font-medium text-muted-foreground"> / {resultado.banca === "ENEM" ? "1000" : "20"}</span>
          </p>
        </div>

        {resultado.banca === "ENEM" ? (
          <div className="mt-5 space-y-4">
            {resultado.competencias.map((competencia) => (
              <article key={competencia.numero} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">Competência {competencia.numero} · {competencia.nome}</h3>
                  <span className="rounded-full bg-soft-blue px-3 py-1 text-sm font-bold text-deep-blue">{competencia.nota}/200</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{competencia.analise}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <p className="rounded-lg bg-muted p-3 text-sm"><strong>Eixos formativos:</strong> comentários estimativos para orientar a revisão, sem notas individuais e sem reproduzir uma pontuação oficial por competência da UERJ.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {resultado.eixos.map((eixo) => <article key={eixo.nome} className="rounded-xl border border-border p-4"><h3 className="font-semibold">{eixo.nome}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{eixo.analise}</p></article>)}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <FeedbackLista titulo="Pontos fortes" itens={resultado.pontosFortes} />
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
        {itens.map((item, index) => <li key={index} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" /> <span>{item}</span></li>)}
      </ul>
    </article>
  );
}
