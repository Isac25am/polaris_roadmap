import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { prepararMath } from "@/lib/markdown-math";
import { sanitizarConteudoGerado } from "@/lib/generated-content";

const DETAILS_RE = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;

type Props = { texto: string; chavesJson?: string[] };

function preparar(texto: string, chavesJson?: string[]) {
  return prepararMath(sanitizarConteudoGerado(texto, chavesJson));
}

function MD({ texto, chavesJson }: Props) {
  return <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{preparar(texto, chavesJson)}</ReactMarkdown>;
}

export function MarkdownInlineGerado({ texto, chavesJson }: Props) {
  const limpo = preparar(texto, chavesJson);
  if (!limpo) return null;
  return (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{ p: ({ children }) => <span>{children}</span> }}
    >
      {limpo}
    </ReactMarkdown>
  );
}

/** Renderiza conteúdo novo ou antigo com a mesma limpeza e suporte a KaTeX. */
export function MarkdownGerado({ texto, chavesJson }: Props) {
  const limpo = sanitizarConteudoGerado(texto, chavesJson);
  if (!limpo) {
    return <p className="text-sm text-muted-foreground">Este conteúdo não pôde ser exibido com segurança. Tente gerá-lo novamente.</p>;
  }

  const partes: Array<{ resposta: false; conteudo: string } | { resposta: true; titulo: string; conteudo: string }> = [];
  let ultimo = 0;
  for (const m of limpo.matchAll(DETAILS_RE)) {
    const inicio = m.index ?? 0;
    if (inicio > ultimo) partes.push({ resposta: false, conteudo: limpo.slice(ultimo, inicio) });
    partes.push({ resposta: true, titulo: (m[1] ?? "Resposta").trim() || "Resposta", conteudo: (m[2] ?? "").trim() });
    ultimo = inicio + m[0].length;
  }
  if (ultimo < limpo.length) partes.push({ resposta: false, conteudo: limpo.slice(ultimo) });

  return (
    <>
      {partes.map((parte, i) => parte.resposta ? (
        <details key={i} className="my-3 rounded-lg border border-border bg-muted/40 p-3">
          <summary className="cursor-pointer text-sm font-semibold">{parte.titulo}</summary>
          <div className="mt-2"><MD texto={parte.conteudo} /></div>
        </details>
      ) : (
        <MD key={i} texto={parte.conteudo} />
      ))}
    </>
  );
}
