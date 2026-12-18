// Aplica as preferências da conta e registra o dia de uso.
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { registrarDia } from "@/lib/conquistas";
import {
  aplicar,
  gravarConta,
  hojeLocal,
  lerConta,
  lerLocal,
  PADRAO,
  type DadosConta,
} from "@/lib/preferencias";
import { iniciarTraducao } from "@/lib/traducao";

export function PreferenciasGlobais() {
  const { user } = useAuth();
  const conta = user?.user_metadata as DadosConta | undefined;
  const chave = JSON.stringify(conta?.preferencias ?? null);

  useEffect(() => {
    const salvas = JSON.parse(chave);
    const p = salvas ? { ...PADRAO, ...salvas } : lerLocal();
    aplicar(p);
    return iniciarTraducao(p.idioma);
  }, [chave]);

  useEffect(() => {
    if (!user?.id) return;
    lerConta()
      .then(async (dados) => {
        const uso = registrarDia(dados.uso, hojeLocal());
        if (uso) await gravarConta({ uso });
      })
      .catch((erro) => console.warn("Não registrei o dia de uso", erro));
  }, [user?.id]);

  return null;
}
