export type BancaRedacao = "ENEM" | "UERJ" | "FUVEST" | "UNICAMP";
export const BANCAS_REDACAO: readonly BancaRedacao[] = ["ENEM", "UERJ", "FUVEST", "UNICAMP"];

export interface TemaRedacao {
  id: string;
  banca: BancaRedacao;
  ano: number;
  titulo: string;
  /** Proposta/gênero pedido, em linguagem resumida. */
  orientacao: string;
  materialBase?: string;
  /** PDF oficial da prova, quando conferido. */
  provaUrl?: string;
  /** Página do PDF onde está a proposta de redação (só preencher se conferida). */
  provaPagina?: number;
  /** Página (oficial ou de portal) de onde o tema foi conferido. */
  fonteUrl: string;
  /**
   * Textos motivadores reproduzidos literalmente da prova. Só entram aqui textos
   * conferidos; nunca texto escrito por IA ou de memória.
   */
  textos?: Array<{ rotulo: string; fonte?: string; conteudo: string }>;
}

const ENEM_ORIENTACAO =
  "Texto dissertativo-argumentativo em modalidade escrita formal, de 7 a 30 linhas, com proposta de intervenção que respeite os direitos humanos.";
const ENEM_PAGINA =
  "https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos";
const ENEM = (ano: number, titulo: string, extra: Partial<TemaRedacao> = {}): TemaRedacao => ({
  id: `enem-${ano}`,
  banca: "ENEM",
  ano,
  titulo,
  orientacao: ENEM_ORIENTACAO,
  fonteUrl: `${ENEM_PAGINA}/${ano}`,
  ...extra,
});
const UERJ_ORIENTACAO = "Texto dissertativo-argumentativo em prosa, com título, norma-padrão e de 20 a 30 linhas.";

export const TEMAS_REDACAO: readonly TemaRedacao[] = [
  ENEM(2025, "Perspectivas acerca do envelhecimento na sociedade brasileira", {
    provaUrl: "https://download.inep.gov.br/enem/provas_e_gabaritos/2025_PV_impresso_D1_CD1.pdf",
  }),
  ENEM(2024, "Desafios para a valorização da herança africana no Brasil", {
    provaUrl: "https://download.inep.gov.br/enem/provas_e_gabaritos/2024_PV_impresso_D1_CD1.pdf",
  }),
  ENEM(2023, "Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil"),
  ENEM(2022, "Desafios para a valorização de comunidades e povos tradicionais no Brasil"),
  ENEM(2021, "Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil"),
  ENEM(2020, "O estigma associado às doenças mentais na sociedade brasileira"),
  ENEM(2019, "Democratização do acesso ao cinema no Brasil"),
  ENEM(2018, "Manipulação do comportamento do usuário pelo controle de dados na internet"),
  ENEM(2017, "Desafios para a formação educacional de surdos no Brasil"),
  ENEM(2016, "Caminhos para combater a intolerância religiosa no Brasil"),
  ENEM(2015, "A persistência da violência contra a mulher na sociedade brasileira"),

  { id: "uerj-2027", banca: "UERJ", ano: 2027, titulo: "A sátira política é necessária em regimes autoritários?", materialBase: "O bem-amado, de Dias Gomes", orientacao: UERJ_ORIENTACAO, fonteUrl: "https://vestibulares.estrategia.com/portal/noticias/tema-de-redacao-uerj-2027-a-satira-politica-e-necessaria-em-regimes-autoritarios/" },
  { id: "uerj-2026", banca: "UERJ", ano: 2026, titulo: "É possível, nos dias atuais, ser fiel a si mesmo, como aconselha Polônio?", materialBase: "Hamlet, de William Shakespeare", orientacao: UERJ_ORIENTACAO, provaUrl: "https://www.vestibular.uerj.br/anexos/263/provas/Redacao.pdf", fonteUrl: "https://www.vestibular.uerj.br/?page_id=16334" },
  { id: "uerj-2025", banca: "UERJ", ano: 2025, titulo: "O governo de uma nação pode exercer controle sobre o corpo feminino com base em princípios religiosos?", materialBase: "O conto da aia, de Margaret Atwood", orientacao: UERJ_ORIENTACAO, provaUrl: "https://www.vestibular.uerj.br/anexos/253/provas/Redacao.pdf", fonteUrl: "https://www.vestibular.uerj.br/?page_id=15203" },
  { id: "uerj-2024", banca: "UERJ", ano: 2024, titulo: "Qual seria, para você, a moral da história narrada em “O menino do pijama listrado”?", materialBase: "O menino do pijama listrado, de John Boyne", orientacao: UERJ_ORIENTACAO, fonteUrl: "https://aprovatotal.com.br/tema-redacao-uerj-2024/" },
  { id: "uerj-2023", banca: "UERJ", ano: 2023, titulo: "A capacidade de se opor a um destino socialmente estabelecido fortalece nossa humanidade?", materialBase: "Não me abandone jamais, de Kazuo Ishiguro", orientacao: UERJ_ORIENTACAO, fonteUrl: "https://vestibulares.estrategia.com/portal/wp-content/uploads/2024/02/2023.pdf" },
  { id: "uerj-2022", banca: "UERJ", ano: 2022, titulo: "O princípio “certeza não é verdade” deve orientar as pessoas na condução de suas vidas públicas e privadas?", materialBase: "Uma janela em Copacabana, de Luiz Alfredo Garcia-Roza", orientacao: UERJ_ORIENTACAO, fonteUrl: "https://vestibulares.estrategia.com/portal/noticias/tema-de-redacao-uerj-2022" },

  { id: "fuvest-2027", banca: "FUVEST", ano: 2027, titulo: "O ser humano é mortal, mas suas criações, nem sempre", orientacao: "Duas propostas à escolha: dissertação sobre a frase temática ou narrativa em primeira pessoa.", fonteUrl: "https://querobolsa.com.br/revista/tema-de-redacao-fuvest-2027" },
  { id: "fuvest-2026", banca: "FUVEST", ano: 2026, titulo: "O perdão é um ato que pode ser condicionado ou limitado", orientacao: "Duas propostas à escolha: texto dissertativo-argumentativo sobre o tema ou carta pessoal.", provaUrl: "https://www.fuvest.br/fuvest2026-fase2-dia1-prova.pdf", fonteUrl: "https://vestibulares.estrategia.com/portal/noticias/tema-de-redacao-fuvest-2026-aborda-o-perdao/" },
  { id: "fuvest-2025", banca: "FUVEST", ano: 2025, titulo: "As relações sociais por meio da solidariedade", orientacao: "Texto dissertativo-argumentativo a partir da frase temática e da coletânea.", fonteUrl: "https://vestibulares.estrategia.com/portal/?p=132216" },
  { id: "fuvest-2024", banca: "FUVEST", ano: 2024, titulo: "Educação básica e formação profissional: entre a multitarefa e a reflexão", orientacao: "Texto dissertativo-argumentativo a partir da frase temática e da coletânea.", fonteUrl: "https://vestibulares.estrategia.com/portal/materias/redacao/temas-redacao-vestibular-fuvest-ultimos-anos/" },

  { id: "unicamp-2027-a", banca: "UNICAMP", ano: 2027, titulo: "Terras raras e soberania nacional", orientacao: "Parecer técnico, como geólogo consultado pelo Ministério de Minas e Energia, descrevendo um modelo de exploração.", fonteUrl: "https://vestibulares.estrategia.com/portal/noticias/temas-de-redacao-unicamp-2027-terras-raras-e-o-impacto-da-universidade-publica-para-os-estudantes/" },
  { id: "unicamp-2027-b", banca: "UNICAMP", ano: 2027, titulo: "Impacto da universidade pública na trajetória dos estudantes", orientacao: "Crônica de jovem formado pela Unicamp para o jornal do DCE, narrando um episódio da vida universitária.", fonteUrl: "https://vestibulares.estrategia.com/portal/noticias/temas-de-redacao-unicamp-2027-terras-raras-e-o-impacto-da-universidade-publica-para-os-estudantes/" },
  { id: "unicamp-2026-a", banca: "UNICAMP", ano: 2026, titulo: "Discurso de ódio contra mulheres (machosfera)", orientacao: "Depoimento pessoal de jovem jornalista que se infiltrou em comunidade virtual e narra um episódio.", fonteUrl: "https://comentario.fariasbrito.com.br/upload/files/1764526358.1529568439.pdf" },
  { id: "unicamp-2026-b", banca: "UNICAMP", ano: 2026, titulo: "Importância histórica da CLT", orientacao: "Nota de esclarecimento institucional explicando o que significa “ser CLT” e sua importância histórica.", fonteUrl: "https://comentario.fariasbrito.com.br/upload/files/1764526358.1529568439.pdf" },
  { id: "unicamp-2025-a", banca: "UNICAMP", ano: 2025, titulo: "Desigualdade de gênero na política", orientacao: "Projeto de lei com propostas de combate ao problema, como integrante de coletivo pela igualdade de gênero.", fonteUrl: "https://vestibulares.estrategia.com/portal/materias/redacao/temas-de-redacao-da-unicamp-dos-anos-anteriores/" },
  { id: "unicamp-2025-b", banca: "UNICAMP", ano: 2025, titulo: "Jogos de azar entre crianças", orientacao: "Comunicado à comunidade escolar, como diretor(a) de escola pública.", fonteUrl: "https://vestibulares.estrategia.com/portal/materias/redacao/temas-de-redacao-da-unicamp-dos-anos-anteriores/" },
  { id: "unicamp-2024-a", banca: "UNICAMP", ano: 2024, titulo: "Direitos de empregadas domésticas", orientacao: "Carta-denúncia ao Ministério Público do Trabalho.", provaUrl: "https://www.comvest.unicamp.br/vest2024/F2/provas/2024F2redporingcn.pdf", fonteUrl: "https://www.comvest.unicamp.br/vest2024/F2/provas/2024F2redporingcn.pdf" },
  { id: "unicamp-2024-b", banca: "UNICAMP", ano: 2024, titulo: "Acolhimento a refugiados", orientacao: "Discurso de resposta como delegado brasileiro em simulação de assembleia.", provaUrl: "https://www.comvest.unicamp.br/vest2024/F2/provas/2024F2redporingcn.pdf", fonteUrl: "https://www.comvest.unicamp.br/vest2024/F2/provas/2024F2redporingcn.pdf" },
];

/** Link do PDF já posicionado na proposta de redação (página conferida ou busca pelo título da seção). */
export function linkProva(t: TemaRedacao): string | undefined {
  if (!t.provaUrl) return undefined;
  if (t.provaPagina) return `${t.provaUrl}#page=${t.provaPagina}`;
  if (t.banca === "ENEM") return `${t.provaUrl}#search=${encodeURIComponent("PROPOSTA DE REDAÇÃO")}&phrase=true`;
  return t.provaUrl;
}

export function nomeTema(t: TemaRedacao) {
  return `${t.banca} ${t.ano} — ${t.titulo}`;
}

/** Banca sugerida a partir do vestibular escolhido no cadastro do aluno. */
export function bancaDoVestibular(vestibular: string | undefined): BancaRedacao {
  const v = (vestibular ?? "").toUpperCase();
  if (v.startsWith("UERJ")) return "UERJ";
  if (v.startsWith("FUVEST")) return "FUVEST";
  if (v.startsWith("UNICAMP")) return "UNICAMP";
  return "ENEM";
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
    aviso: "Mesmos 5 critérios e escala do ENEM (0 a 200 em cada competência). A nota é uma estimativa de IA, não oficial.",
    regrasZero: "Nota zero para: fuga total ao tema, texto que não seja dissertativo-argumentativo, até 7 linhas, cópia dos textos motivadores, desrespeito aos direitos humanos em toda a redação ou parte desconectada do tema.",
    criterios: [
      { nome: "Competência 1 — Norma culta", descricao: "Domínio da modalidade escrita formal da língua portuguesa (ortografia, acentuação, concordância, regência, pontuação, estrutura sintática).", max: 200, passo: 40 },
      { nome: "Competência 2 — Tema e tipo textual", descricao: "Compreensão da proposta, desenvolvimento do tema dentro do texto dissertativo-argumentativo e uso de repertório sociocultural produtivo.", max: 200, passo: 40 },
      { nome: "Competência 3 — Argumentação", descricao: "Seleção, relação, organização e interpretação de informações, fatos, opiniões e argumentos em defesa de um ponto de vista, com projeto de texto.", max: 200, passo: 40 },
      { nome: "Competência 4 — Coesão", descricao: "Mecanismos linguísticos para a argumentação: conectivos, referenciação, articulação entre frases, parágrafos e ideias.", max: 200, passo: 40 },
      { nome: "Competência 5 — Proposta de intervenção", descricao: "Proposta detalhada (agente, ação, meio/modo, finalidade e detalhamento) que respeite os direitos humanos e se relacione ao problema discutido.", max: 200, passo: 40 },
    ],
  },
  UERJ: {
    escalaTotal: 20,
    oficial: false,
    aviso: "A UERJ avalia estes quatro aspectos na redação (20 pontos), mas não divulga a pontuação de cada um: a divisão em 5 pontos por aspecto é uma estimativa pedagógica de IA, não oficial.",
    regrasZero: "A UERJ atribui zero a redação feita a lápis, fora do espaço indicado ou com identificação do candidato.",
    criterios: [
      { nome: "Atendimento à questão-tema", descricao: "Responder à questão proposta (e, quando houver, dialogar com a obra-base) sem fugir dela no todo ou em parte.", max: 5 },
      { nome: "Tese e argumentos", descricao: "Tese clara no gênero dissertativo-argumentativo, defendida com argumentos válidos, suficientes e pertinentes, e conclusão coerente.", max: 5 },
      { nome: "Coesão", descricao: "Ligação entre as partes do texto por recursos coesivos variados.", max: 5 },
      { nome: "Norma-padrão e fluidez", descricao: "Uso adequado da norma-padrão e leitura fluida.", max: 5 },
    ],
  },
  FUVEST: {
    escalaTotal: 40,
    oficial: false,
    aviso: "Critérios e pesos (3/2/3/2) segundo análise de professores da USP, não o edital; o total de 40 pontos é uma estimativa pedagógica de IA, não oficial.",
    regrasZero: "Costuma receber zero: fuga ao tema ou à modalidade pedida, cópia da coletânea ou texto em branco.",
    criterios: [
      { nome: "Tema", descricao: "Abordagem da frase temática e uso da coletânea.", max: 12 },
      { nome: "Estrutura dissertativa", descricao: "Introdução com tese, desenvolvimento e fechamento.", max: 8 },
      { nome: "Coesão, coerência e progressão argumentativa", descricao: "Articulação formal e de sentido.", max: 12 },
      { nome: "Correção gramatical e adequação vocabular", descricao: "Domínio da norma-padrão e convenções da escrita.", max: 8 },
    ],
  },
  UNICAMP: {
    escalaTotal: 20,
    oficial: false,
    aviso: "A UNICAMP avalia estes quatro aspectos, mas não divulga pontuação por critério: a escala de 5 pontos por aspecto é uma estimativa pedagógica de IA, não oficial.",
    regrasZero: "Fuga à proposta, ao gênero pedido ou cópia dos textos de apoio prejudicam gravemente a avaliação.",
    criterios: [
      { nome: "Proposta temática", descricao: "Atendimento ao que o candidato precisa discutir no texto.", max: 5 },
      { nome: "Gênero", descricao: "Adequação ao gênero e ao papel de autor solicitados.", max: 5 },
      { nome: "Leitura dos textos", descricao: "Aproveitamento crítico (sem copiar) dos textos da coletânea.", max: 5 },
      { nome: "Convenções da escrita e coesão", descricao: "Norma-padrão, coesão e coerência.", max: 5 },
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

export interface ApoioRedacao {
  textos: Array<{ rotulo: string; conteudo: string }>;
}
