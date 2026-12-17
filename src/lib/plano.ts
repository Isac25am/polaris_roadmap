// Monta o cronograma no próprio código: a IA só sugere tópicos, e se ela falhar o banco abaixo assume.

export interface Topico {
  materia: string;
  topico: string;
  descricao: string;
}

export interface Bloco extends Topico {
  diaIndice: number;
  duracaoMin: number;
  vestibular: string;
}

const BANCO: Record<string, string[]> = {
  Matemática: [
    "Razão, proporção e porcentagem",
    "Função afim: gráfico e problemas",
    "Função quadrática: vértice e raízes",
    "Estatística: média, moda e mediana",
    "Geometria plana: áreas e perímetros",
    "Probabilidade e contagem",
    "Geometria espacial: volumes",
    "Exponencial e logaritmo",
    "Juros simples e compostos",
    "Trigonometria no triângulo retângulo",
  ],
  "Linguagens e Códigos": [
    "Interpretação de texto: tese e argumentos",
    "Funções da linguagem",
    "Figuras de linguagem",
    "Gêneros textuais e intencionalidade",
    "Variação linguística",
    "Modernismo brasileiro",
    "Coesão e conectivos",
    "Sintaxe: período composto",
  ],
  "Ciências da Natureza": [
    "Ecologia: cadeias alimentares e impactos",
    "Cinemática: velocidade e aceleração",
    "Estequiometria",
    "Citologia e metabolismo",
    "Eletricidade: circuitos e consumo",
    "Soluções e concentração",
    "Genética: leis de Mendel",
    "Termologia e calorimetria",
    "Química orgânica: funções",
    "Ondas e fenômenos ondulatórios",
  ],
  "Ciências Humanas": [
    "Brasil Colônia: economia e sociedade",
    "Era Vargas",
    "Ditadura militar e redemocratização",
    "Urbanização brasileira",
    "Globalização e mundo do trabalho",
    "Cidadania e movimentos sociais",
    "Climas e biomas do Brasil",
    "Filosofia: ética e política",
    "Revolução Industrial",
    "Sociologia: cultura e identidade",
  ],
  Redação: [
    "Tese e projeto de texto",
    "Proposta de intervenção com os 5 elementos",
    "Repertório sociocultural produtivo",
    "Coesão entre parágrafos",
  ],
};

const descricaoPadrao = (topico: string) =>
  `Estude "${topico}", resolva 6 questões e explique o conteúdo com suas palavras, sem consultar.`;

/** Aproveita o que vier certo da IA; qualquer formato ruim vira lista vazia. */
export function lerTopicos(texto: string): Topico[] {
  try {
    const dados = JSON.parse(texto.slice(texto.indexOf("{"), texto.lastIndexOf("}") + 1));
    if (!Array.isArray(dados?.topicos)) return [];
    return dados.topicos.flatMap((t: Record<string, unknown> | null) => {
      const materia = String(t?.["materia"] ?? "").trim();
      const topico = String(t?.["topico"] ?? "").trim();
      if (!(materia in BANCO) || !topico) return [];
      const descricao = String(t?.["descricao"] ?? "").trim() || descricaoPadrao(topico);
      return [{ materia, topico, descricao }];
    });
  } catch {
    return [];
  }
}

export interface PerfilPlano {
  vestibulares: string[];
  horizonte: number;
  diasSemana: number;
  minutosPorDia: number;
  /** Autoavaliação de 1 (fraco) a 5 (forte) por matéria. */
  autoavaliacao: Record<string, number>;
  /** "Matéria — Tópico" com erros recentes. */
  fracos: string[];
  sugeridos: Topico[];
}

export function montarPlano(p: PerfilPlano): Bloco[] {
  const materias = Object.keys(BANCO)
    .filter((m) => m !== "Redação")
    .sort((a, b) => (p.autoavaliacao[a] ?? 3) - (p.autoavaliacao[b] ?? 3));

  const filas = new Map<string, Topico[]>();
  for (const materia of Object.keys(BANCO)) {
    const erros = p.fracos
      .filter((f) => f.startsWith(`${materia} — `))
      .map((f) => f.slice(materia.length + 3));
    const lista = [
      ...erros.map((topico) => ({ materia, topico, descricao: descricaoPadrao(topico) })),
      ...p.sugeridos.filter((t) => t.materia === materia),
      ...BANCO[materia]!.map((topico) => ({ materia, topico, descricao: descricaoPadrao(topico) })),
    ];
    filas.set(materia, [...new Map(lista.map((t) => [t.topico.toLowerCase(), t])).values()]);
  }

  const porDia = Math.max(3, Math.min(4, Math.round(p.minutosPorDia / 50)));
  const duracaoMin = Math.max(30, Math.min(60, Math.floor(p.minutosPorDia / porDia / 5) * 5));
  const usados = new Map<string, number>();
  const semanasComRedacao = new Set<number>();
  const blocos: Bloco[] = [];
  let giro = 0;

  for (let dia = 0; dia < p.horizonte; dia++) {
    if (dia % 7 >= p.diasSemana) continue; // folga
    const doDia: string[] = [];
    const semana = Math.floor(dia / 7);
    if (!semanasComRedacao.has(semana)) {
      semanasComRedacao.add(semana);
      doDia.push("Redação");
    }
    while (doDia.length < porDia) doDia.push(materias[giro++ % materias.length]!);

    for (const materia of doDia) {
      const fila = filas.get(materia)!;
      const n = usados.get(materia) ?? 0;
      usados.set(materia, n + 1);
      blocos.push({
        ...fila[n % fila.length]!,
        diaIndice: dia,
        duracaoMin,
        vestibular: p.vestibulares[blocos.length % p.vestibulares.length]!,
      });
    }
  }
  return blocos;
}
