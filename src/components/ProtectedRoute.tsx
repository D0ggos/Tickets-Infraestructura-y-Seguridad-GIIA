import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: Props) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const validate = async () => {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      if (!token) {
        navigate("/auth", { replace: true });
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          // token invalid or expired
          localStorage.removeItem("access_token");
          navigate("/auth", { replace: true });
          return;
        }
        // OK
      } catch (err) {
        localStorage.removeItem("access_token");
        navigate("/auth", { replace: true });
        return;
      } finally {
        setChecking(false);
      }
    };

    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checking) return null; // or a spinner if you prefer

  return <>{children}</>;
};

export default ProtectedRoute;
