// Leitura da correção e travas objetivas, para a IA não inflar a nota do ENEM.
import { z } from "zod";
import { textoGeradoObrigatorio } from "./generated-content";

const lista = z.array(z.string()).catch([]);
const correcaoSchema = z.object({
  desvios: z.array(z.string()),
  repertorioProdutivo: z.boolean(),
  proposta: z.object({
    agente: z.boolean(),
    acao: z.boolean(),
    meio: z.boolean(),
    finalidade: z.boolean(),
    detalhamento: z.boolean(),
  }),
  criterios: z.array(z.object({ nota: z.coerce.number(), analise: z.string() })).length(5),
  pontosFortes: lista,
  pontosMelhorar: lista,
  proximosPassos: lista,
});

export type CorrecaoBruta = z.infer<typeof correcaoSchema>;

/** Aceita o JSON mesmo cercado por crases ou texto, e exige todos os campos. */
export function lerCorrecao(texto: string): CorrecaoBruta {
  const json = texto.slice(texto.indexOf("{"), texto.lastIndexOf("}") + 1);
  const dados = correcaoSchema.parse(JSON.parse(json));
  dados.criterios.forEach((c) => textoGeradoObrigatorio(c.analise));
  return dados;
}

/** Notas das 5 competências, arredondadas a múltiplos de 40 e limitadas pelas evidências. */
export function notasEnem(r: CorrecaoBruta): number[] {
  const desvios = r.desvios.length;
  const elementos = Object.values(r.proposta).filter(Boolean).length;
  const tetos = [
    desvios >= 12 ? 80 : desvios >= 5 ? 120 : desvios >= 3 ? 160 : 200,
    r.repertorioProdutivo ? 200 : 160,
    200,
    200,
    elementos * 40,
  ];
  return r.criterios.map((c, i) => {
    const nota = Number.isFinite(c.nota) ? c.nota : 0;
    return Math.min(tetos[i]!, Math.max(0, Math.round(nota / 40) * 40));
  });
}
