import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import logoGIIA from "@/assets/Logo_GIIA.png";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      // remove JWT token stored in localStorage
      localStorage.removeItem("access_token");
      toast.success("Sesión cerrada");
      navigate("/auth");
    } catch (error: any) {
      toast.error("Error al cerrar sesión");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoGIIA} alt="GIIA" className="w-12 h-12" />
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                GIIA - Infraestructura y Seguridad
              </h1>
              <p className="text-sm text-muted-foreground">Sistema de Gestión de Solicitudes</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="border-t mt-8 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 text-center">
          <p className="text-xs text-muted-foreground">
            Desarrollado por Pedro "D0ggos" Muñoz para GIIA - Infraestructura y Seguridad ❤️
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
