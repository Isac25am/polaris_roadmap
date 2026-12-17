export type BancaRedacao = "ENEM";

export interface TemaRedacao {
  id: string;
  banca: BancaRedacao;
  ano: number;
  titulo: string;
  /** Proposta/gênero pedido, em linguagem resumida. */
  orientacao: string;
  materialBase?: string;
  /** PDF oficial da prova, com os textos motivadores. */
  provaUrl: string;
  /** Página do PDF onde está a proposta de redação (conferida). */
  provaPagina: number;
}

const ENEM_ORIENTACAO =
  "Texto dissertativo-argumentativo em modalidade escrita formal, de 7 a 30 linhas, com proposta de intervenção que respeite os direitos humanos.";
const INEP = "https://download.inep.gov.br/enem/provas_e_gabaritos";
const INEP_ANTIGO = "https://download.inep.gov.br/educacao_basica/enem/provas";
const ENEM = (ano: number, provaPagina: number, titulo: string): TemaRedacao => ({
  id: `enem-${ano}`,
  banca: "ENEM",
  ano,
  titulo,
  orientacao: ENEM_ORIENTACAO,
  provaUrl: `${ano >= 2020 ? INEP : `${INEP_ANTIGO}/${ano}`}/${ano}_PV_impresso_D1_CD1.pdf`,
  provaPagina,
});

/** Só entram temas cujo PDF oficial (com os textos motivadores) e página foram conferidos. */
export const TEMAS_REDACAO: readonly TemaRedacao[] = [
  ENEM(2026, 18, "A valorização do Sistema Único de Saúde (SUS) como direito universal"),
  ENEM(2025, 20, "Perspectivas acerca do envelhecimento na sociedade brasileira"),
  ENEM(2024, 18, "Desafios para a valorização da herança africana no Brasil"),
  ENEM(
    2023,
    20,
    "Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil",
  ),
  ENEM(2022, 20, "Desafios para a valorização de comunidades e povos tradicionais no Brasil"),
  ENEM(2021, 21, "Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil"),
  ENEM(2020, 19, "O estigma associado às doenças mentais na sociedade brasileira"),
  ENEM(2019, 20, "Democratização do acesso ao cinema no Brasil"),
  ENEM(2018, 19, "Manipulação do comportamento do usuário pelo controle de dados na internet"),
  ENEM(2017, 19, "Desafios para a formação educacional de surdos no Brasil"),
];

/** Link do PDF oficial já na página da proposta de redação. */
export function linkProva(t: TemaRedacao): string {
  return `${t.provaUrl}#page=${t.provaPagina}`;
}

// ---------------- Critérios de correção por banca ----------------

export interface CriterioBanca {
  nome: string;
  descricao: string;
  max: number;
  /** Se definido, as notas devem ser múltiplos deste passo (ENEM: 0, 40, ..., 200). */
  passo?: number;
}
export interface CriteriosBanca {
  escalaTotal: number;
  criterios: CriterioBanca[];
  /** true quando a pontuação por critério é a divulgada oficialmente pela banca. */
  oficial: boolean;
  aviso: string;
  regrasZero: string;
}

export const CRITERIOS: Record<BancaRedacao, CriteriosBanca> = {
  ENEM: {
    escalaTotal: 1000,
    oficial: true,
    aviso:
      "Mesmos 5 critérios e escala do ENEM (0 a 200 em cada competência). A nota é uma estimativa de IA, não oficial.",
    regrasZero:
      "Nota zero para: fuga total ao tema, texto que não seja dissertativo-argumentativo, até 7 linhas, cópia dos textos motivadores, desrespeito aos direitos humanos em toda a redação ou parte desconectada do tema.",
    criterios: [
      {
        nome: "Competência 1 — Norma culta",
        descricao:
          "Domínio da modalidade escrita formal da língua portuguesa (ortografia, acentuação, concordância, regência, pontuação, estrutura sintática).",
        max: 200,
        passo: 40,
      },
      {
        nome: "Competência 2 — Tema e tipo textual",
        descricao:
          "Compreensão da proposta, desenvolvimento do tema dentro do texto dissertativo-argumentativo e uso de repertório sociocultural produtivo.",
        max: 200,
        passo: 40,
      },
      {
        nome: "Competência 3 — Argumentação",
        descricao:
          "Seleção, relação, organização e interpretação de informações, fatos, opiniões e argumentos em defesa de um ponto de vista, com projeto de texto.",
        max: 200,
        passo: 40,
      },
      {
        nome: "Competência 4 — Coesão",
        descricao:
          "Mecanismos linguísticos para a argumentação: conectivos, referenciação, articulação entre frases, parágrafos e ideias.",
        max: 200,
        passo: 40,
      },
      {
        nome: "Competência 5 — Proposta de intervenção",
        descricao:
          "Proposta detalhada (agente, ação, meio/modo, finalidade e detalhamento) que respeite os direitos humanos e se relacione ao problema discutido.",
        max: 200,
        passo: 40,
      },
    ],
  },
};

// ---------------- Resultado da correção ----------------

export interface NotaCriterio {
  nome: string;
  nota: number;
  max: number;
  analise: string;
}
export interface CorrecaoRedacao {
  banca: BancaRedacao;
  total: number;
  escalaTotal: number;
  oficial: boolean;
  aviso: string;
  criterios: NotaCriterio[];
  pontosFortes: string[];
  pontosMelhorar: string[];
  proximosPassos: string[];
}
