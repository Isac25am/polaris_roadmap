// Preferências, uso e conquistas ficam nos metadados da conta (seguem o aluno em qualquer aparelho).
import { supabase } from "@/integrations/supabase/client";
import type { Uso } from "./conquistas";
import type { Idioma } from "./traducao";

export interface Preferencias {
  idioma: Idioma;
  tema: "claro" | "escuro";
  textoGrande: boolean;
  semAnimacoes: boolean;
}

export const PADRAO: Preferencias = {
  idioma: "pt",
  tema: "claro",
  textoGrande: false,
  semAnimacoes: false,
};

export interface DadosConta {
  preferencias?: Partial<Preferencias>;
  uso?: Uso;
  redacoes?: number;
  melhorRedacao?: number;
  conquistas?: Record<string, string>;
}

const CHAVE = "polaris-preferencias";

export function lerLocal(): Preferencias {
  try {
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) ?? "{}") };
  } catch {
    return PADRAO;
  }
}

export function aplicar(p: Preferencias) {
  const raiz = document.documentElement;
  raiz.classList.toggle("dark", p.tema === "escuro");
  raiz.classList.toggle("texto-grande", p.textoGrande);
  raiz.classList.toggle("sem-animacoes", p.semAnimacoes);
  raiz.lang = p.idioma === "pt" ? "pt-BR" : p.idioma;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    /* sem armazenamento: vale a preferência da conta */
  }
}

export async function lerConta(): Promise<DadosConta> {
  const { data } = await supabase.auth.getUser();
  return (data.user?.user_metadata ?? {}) as DadosConta;
}

export async function gravarConta(dados: DadosConta) {
  const { error } = await supabase.auth.updateUser({ data: dados });
  if (error) throw error;
}

export const hojeLocal = () => new Date().toLocaleDateString("en-CA");

/** Conta uma redação corrigida. Falha aqui nunca atrapalha a correção. */
export async function registrarRedacao(nota: number) {
  try {
    const conta = await lerConta();
    await gravarConta({
      redacoes: (conta.redacoes ?? 0) + 1,
      melhorRedacao: Math.max(nota, conta.melhorRedacao ?? 0),
    });
  } catch (erro) {
    console.warn("Não registrei a redação nas conquistas", erro);
  }
}
