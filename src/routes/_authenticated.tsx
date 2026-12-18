import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  Link,
  useLocation,
} from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      throw redirect({ to: "/auth", search: { redirect: location.href } });
    }
  },
  component: AuthLayout,
});

function AuthLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const isOnboarding = location.pathname.startsWith("/onboarding");

  async function sair() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      {!isOnboarding && (
        <header className="cabecalho-fixo border-b border-border-subtle bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <Link to="/dashboard" className="flex items-center gap-2">
              <img src="/logo-icone.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
              <span className="text-lg font-bold tracking-tight">Polaris Roadmap</span>
            </Link>
            <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
              <Link
                to="/dashboard"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                activeProps={{ className: "text-sm font-medium text-foreground" }}
              >
                Cronograma
              </Link>
              <Link
                to="/redacao"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                activeProps={{ className: "text-sm font-medium text-foreground" }}
              >
                Redação
              </Link>
              <Link
                to="/progresso"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                activeProps={{ className: "text-sm font-medium text-foreground" }}
              >
                Progresso
              </Link>
              <Link
                to="/conta"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                activeProps={{ className: "text-sm font-medium text-foreground" }}
              >
                Meu perfil
              </Link>
              <Button variant="ghost" size="sm" onClick={sair}>
                Sair
              </Button>
            </nav>
          </div>
        </header>
      )}
      <div key={location.pathname} className="pagina-entrar">
        <Outlet />
      </div>
    </div>
  );
}
