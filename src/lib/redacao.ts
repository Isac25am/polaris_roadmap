export type BancaRedacao = "ENEM" | "UERJ";

export interface TemaRedacao {
  id: string;
  banca: BancaRedacao;
  ano: number;
  titulo: string;
  provaUrl: string;
  fonteUrl: string;
  orientacao: string;
  materialBase?: string;
}

// Temas e URLs conferidos nos cadernos oficiais do Inep e da UERJ.
export const TEMAS_REDACAO: readonly TemaRedacao[] = [
  {
    id: "enem-2025",
    banca: "ENEM",
    ano: 2025,
    titulo: "Perspectivas acerca do envelhecimento na sociedade brasileira",
    provaUrl: "https://download.inep.gov.br/enem/provas_e_gabaritos/2025_PV_impresso_D1_CD1.pdf",
    fonteUrl: "https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/2025",
    orientacao: "Texto dissertativo-argumentativo de até 30 linhas, com proposta de intervenção que respeite os direitos humanos.",
  },
  {
    id: "enem-2024",
    banca: "ENEM",
    ano: 2024,
    titulo: "Desafios para a valorização da herança africana no Brasil",
    provaUrl: "https://download.inep.gov.br/enem/provas_e_gabaritos/2024_PV_impresso_D1_CD1.pdf",
    fonteUrl: "https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/2024",
    orientacao: "Texto dissertativo-argumentativo de até 30 linhas, com proposta de intervenção que respeite os direitos humanos.",
  },
  {
    id: "uerj-2026",
    banca: "UERJ",
    ano: 2026,
    titulo: "É possível, nos dias atuais, ser fiel a si mesmo, como aconselha Polônio?",
    provaUrl: "https://www.vestibular.uerj.br/anexos/263/provas/Redacao.pdf",
    fonteUrl: "https://www.vestibular.uerj.br/?page_id=16334",
    orientacao: "Texto dissertativo-argumentativo em prosa, com título e 20 a 30 linhas.",
    materialBase: "Hamlet, de William Shakespeare",
  },
  {
    id: "uerj-2025",
    banca: "UERJ",
    ano: 2025,
    titulo: "O governo de uma nação pode exercer controle sobre o corpo feminino com base em princípios religiosos?",
    provaUrl: "https://www.vestibular.uerj.br/anexos/253/provas/Redacao.pdf",
    fonteUrl: "https://www.vestibular.uerj.br/?page_id=15203",
    orientacao: "Texto dissertativo-argumentativo em prosa, com título e 20 a 30 linhas.",
    materialBase: "O conto da Aia, de Margaret Atwood",
  },
];

export const NOMES_COMPETENCIAS_ENEM = [
  "Domínio da escrita formal",
  "Compreensão da proposta e desenvolvimento do tema",
  "Organização e defesa de argumentos",
  "Coesão e articulação textual",
  "Proposta de intervenção e direitos humanos",
] as const;

export interface FeedbackRedacao {
  pontosFortes: string[];
  pontosMelhorar: string[];
  proximosPassos: string[];
}

export interface CorrecaoEnem extends FeedbackRedacao {
  banca: "ENEM";
  total: number;
  competencias: Array<{ numero: number; nome: string; nota: number; analise: string }>;
}

export interface CorrecaoUerj extends FeedbackRedacao {
  banca: "UERJ";
  notaGlobal: number;
  eixos: Array<{ nome: string; analise: string }>;
}

export type CorrecaoRedacao = CorrecaoEnem | CorrecaoUerj;

export function totalNotaEnem(notas: number[]): number {
  return notas.reduce((total, nota) => total + nota, 0);
}
