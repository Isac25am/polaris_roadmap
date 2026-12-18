// Conquistas calculadas a partir do que o aluno fez; as já ganhas ficam gravadas na conta.

export interface Atividade {
  blocos: number;
  revisoes: number;
  questoes: number;
  acertos: number;
  redacoes: number;
  melhorRedacao: number;
  diasUsados: number;
  recorde: number;
}

export interface Conquista {
  id: string;
  icone: string;
  nome: string;
  descricao: string;
  campo: keyof Atividade;
  meta: number;
}

const c = (
  id: string,
  icone: string,
  nome: string,
  descricao: string,
  campo: keyof Atividade,
  meta: number,
): Conquista => ({ id, icone, nome, descricao, campo, meta });

export const CONQUISTAS: readonly Conquista[] = [
  c("bloco-1", "🌱", "Primeiro passo", "Conclua 1 bloco de estudo.", "blocos", 1),
  c("bloco-10", "📚", "Ritmo de estudo", "Conclua 10 blocos de estudo.", "blocos", 10),
  c("bloco-50", "🏔️", "Maratonista", "Conclua 50 blocos de estudo.", "blocos", 50),
  c("revisao-5", "🔁", "Memória afiada", "Conclua 5 revisões.", "revisoes", 5),
  c("questao-10", "✏️", "Mão na massa", "Responda 10 questões.", "questoes", 10),
  c("questao-100", "💯", "Cem questões", "Responda 100 questões.", "questoes", 100),
  c("acerto-50", "🎯", "Boa mira", "Acerte 50 questões.", "acertos", 50),
  c("redacao-1", "📝", "Primeira redação", "Receba a correção de 1 redação.", "redacoes", 1),
  c("redacao-5", "🖋️", "Escritor", "Receba a correção de 5 redações.", "redacoes", 5),
  c("nota-800", "🏅", "Nota 800+", "Tire 800 ou mais em uma redação.", "melhorRedacao", 800),
  c("dias-3", "🔥", "Três dias seguidos", "Use o site 3 dias seguidos.", "recorde", 3),
  c("dias-7", "⭐", "Semana completa", "Use o site 7 dias seguidos.", "recorde", 7),
  c("dias-30", "🏆", "Um mês de presença", "Use o site em 30 dias diferentes.", "diasUsados", 30),
];

export interface Uso {
  ultimo: string;
  total: number;
  sequencia: number;
  recorde: number;
}

/** Registra o dia de hoje (AAAA-MM-DD). Devolve null se já estava registrado. */
export function registrarDia(uso: Partial<Uso> | undefined, hoje: string): Uso | null {
  if (uso?.ultimo === hoje) return null;
  const ontem = new Date(`${hoje}T12:00:00Z`);
  ontem.setUTCDate(ontem.getUTCDate() - 1);
  const sequencia = uso?.ultimo === ontem.toISOString().slice(0, 10) ? (uso.sequencia ?? 0) + 1 : 1;
  return {
    ultimo: hoje,
    total: (uso?.total ?? 0) + 1,
    sequencia,
    recorde: Math.max(sequencia, uso?.recorde ?? 0),
  };
}

/** Junta as conquistas já gravadas com as alcançadas agora; nada ganho se perde. */
export function conquistasGanhas(
  a: Atividade,
  gravadas: Record<string, string>,
  hoje: string,
): Record<string, string> {
  const ganhas = { ...gravadas };
  for (const q of CONQUISTAS) if (a[q.campo] >= q.meta && !ganhas[q.id]) ganhas[q.id] = hoje;
  return ganhas;
}
