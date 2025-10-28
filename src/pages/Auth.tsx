import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import logoGIIA from "@/assets/Logo_GIIA.png";
import Footer from "@/components/Footer";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"cell_member" | "external_user">("external_user");
  const [signupErrors, setSignupErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});

  useEffect(() => {
    // If token exists and is valid, redirect to user area
    const init = async () => {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const user = await res.json();
          const roleStr = (user.role || "").toString().toLowerCase();
          const isAdminUser = roleStr.includes("miembro") || roleStr.includes("celula") || roleStr.includes("célula");
          if (isAdminUser) {
            navigate("/dashboard");
          } else {
            navigate("/user-requests");
          }
        } else {
          localStorage.removeItem("access_token");
        }
      } catch (err) {
        localStorage.removeItem("access_token");
      }
    };
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    // client-side validation
    const errors: { fullName?: string; email?: string; password?: string } = {};
    if (!fullName || fullName.trim().length < 2) errors.fullName = "El nombre completo debe tener al menos 2 caracteres";
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!email || !emailRegex.test(email)) errors.email = "Email inválido";
    if (!password || password.length < 6) errors.password = "La contraseña debe tener al menos 6 caracteres";
    setSignupErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Corrige los errores del formulario");
      return;
    }

    setLoading(true);
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      // map frontend role to backend RoleEnum
      const roleValue = role === "cell_member" ? "Miembro de Célula" : "Externo";
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, email, password, role: roleValue }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        // Pydantic validation errors come as { detail: [ { loc, msg, type, ctx }, ... ] }
        let message = "Error al crear cuenta";
        if (err && err.detail) {
          if (Array.isArray(err.detail)) {
            message = err.detail
              .map((d: any) => {
                if (typeof d === "string") return d;
                const field = Array.isArray(d.loc) && d.loc.length >= 2 ? d.loc[1] : d.loc;
                return field ? `${field}: ${d.msg}` : d.msg;
              })
              .join("; ");
          } else if (typeof err.detail === "string") {
            message = err.detail;
          } else {
            message = JSON.stringify(err.detail);
          }
        } else if (err && err.message) {
          message = err.message;
        }

        throw new Error(message);
      }
      // Do not expect token for unapproved users
      const data = await res.json();
      toast.success(data.detail || "Cuenta creada. Pendiente de aprobación.");
      setEmail("");
      setPassword("");
      setFullName("");
      setRole("external_user");
      // stay on the auth page; user must wait approval
    } catch (error: any) {
      toast.error(error.message || "Error al crear cuenta");
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setLoading(true);
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || err.message || "Error al iniciar sesión");
      }
      const data = await res.json();
      if (data.access_token) {
        localStorage.setItem("access_token", data.access_token);
        // fetch current user to decide where to redirect
        try {
          const meRes = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${data.access_token}` } });
          if (meRes.ok) {
            const user = await meRes.json();
            const roleStr = (user.role || "").toString().toLowerCase();
            const isAdminUser = roleStr.includes("miembro") || roleStr.includes("celula") || roleStr.includes("célula");
            toast.success("Sesión iniciada");
            if (isAdminUser) navigate("/dashboard"); else navigate("/user-requests");
          } else {
            toast.success("Sesión iniciada");
            navigate("/user-requests");
          }
        } catch (e) {
          toast.success("Sesión iniciada");
          navigate("/user-requests");
        }
      } else {
        // Shouldn't happen, but handle gracefully
        toast.success("Sesión iniciada");
        navigate("/user-requests");
      }
    } catch (error: any) {
      toast.error(error.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardHeader className="text-center space-y-4">
            <img src={logoGIIA} alt="GIIA Logo" className="w-24 h-24 mx-auto" />
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                GIIA - Infraestructura y Seguridad
              </CardTitle>
              <CardDescription className="mt-2">
                Sistema de Gestión de Solicitudes
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Iniciar Sesión</TabsTrigger>
                <TabsTrigger value="signup">Registrarse</TabsTrigger>
              </TabsList>
              
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Correo Electrónico</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="tu@correo.cl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Contraseña</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="gradient"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? "Cargando..." : "Iniciar Sesión"}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Nombre Completo</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Tu nombre completo"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                    {signupErrors.fullName && (
                      <p className="text-destructive text-sm mt-1">{signupErrors.fullName}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Correo Electrónico</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="tu@correo.cl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    {signupErrors.email && (
                      <p className="text-destructive text-sm mt-1">{signupErrors.email}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Contraseña</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    {signupErrors.password && (
                      <p className="text-destructive text-sm mt-1">{signupErrors.password}</p>
                    )}
                  </div>
                  <div className="space-y-3">
                    <Label>Tipo de Usuario</Label>
                    <RadioGroup value={role} onValueChange={(value) => setRole(value as "cell_member" | "external_user")}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="external_user" id="external" />
                        <Label htmlFor="external" className="font-normal cursor-pointer">
                          Externo
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cell_member" id="cell_member" />
                        <Label htmlFor="cell_member" className="font-normal cursor-pointer">
                          Miembro de Infraestructura y Seguridad
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <Button
                    type="submit"
                    variant="gradient"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? "Cargando..." : "Crear Cuenta"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default Auth;
