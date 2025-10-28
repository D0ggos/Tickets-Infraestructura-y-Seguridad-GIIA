import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
    const checkUser = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          navigate("/auth");
          return;
        }
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          navigate("/auth");
          return;
        }
        const user = await res.json();
        // role values: 'Miembro de Célula' -> dashboard, otherwise user-requests
        if (user.role === "Miembro de Célula") {
          navigate("/dashboard");
        } else {
          navigate("/user-requests");
        }
      } catch (error) {
        navigate("/auth");
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return null;
};

export default Index;
