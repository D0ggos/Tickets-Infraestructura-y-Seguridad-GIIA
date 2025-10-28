import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, FileText, CheckCircle2, Clock, UserCheck, UserX, Users, Trash } from "lucide-react";

type Request = {
  id: string;
  requester_id: string;
  request_type_id: string;
  title: string;
  description?: string | null;
  status: string;
  created_at: string;
  updated_at?: string | null;
  closed_at?: string | null;
  response?: string | null;
  responded_by?: string | null;
  request_types?: { name: string } | null;
  profiles?: { full_name: string; email: string } | null;
};

type RequestType = { id: string; name: string; is_active: boolean; created_at?: string; description?: string | null; created_by?: string | null };

const Dashboard = () => {
  // Datos de ejemplo hardcodeados
  const exampleRequestTypes: RequestType[] = [
    { id: "1", name: "Solicitud de VPN", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "2", name: "Acceso a Servidor", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "3", name: "Creación de Usuario", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "4", name: "Instalación de Software", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "5", name: "Soporte Técnico General", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "6", name: "Cambio de Contraseña", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "7", name: "Respaldo de Datos", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
    { id: "8", name: "Acceso a Base de Datos", is_active: true, created_at: new Date().toISOString(), description: null, created_by: null },
  ];

  const exampleRequests: Request[] = [
    {
      id: "req1",
      requester_id: "user1",
      request_type_id: "1",
      title: "Acceso VPN para trabajo remoto",
      description: "Necesito acceso VPN para conectarme desde casa y acceder a los recursos internos de la empresa",
      status: "pending",
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      closed_at: null,
      response: null,
      responded_by: null,
      request_types: { name: "Solicitud de VPN" },
      profiles: { full_name: "Juan Pérez", email: "juan.perez@empresa.com" }
    },
    {
      id: "req2",
      requester_id: "user2",
      request_type_id: "2",
      title: "Acceso a servidor de producción",
      description: "Requiero permisos de lectura en el servidor prod-01 para monitoreo de aplicación",
      status: "in_progress",
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      closed_at: null,
      response: null,
      responded_by: null,
      request_types: { name: "Acceso a Servidor" },
      profiles: { full_name: "María García", email: "maria.garcia@empresa.com" }
    },
    {
      id: "req3",
      requester_id: "user3",
      request_type_id: "4",
      title: "Instalación de Visual Studio Code",
      description: "Necesito VS Code instalado en mi equipo de trabajo para desarrollo",
      status: "closed",
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      closed_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      response: "Software instalado correctamente en tu equipo. Ya puedes utilizarlo.",
      responded_by: "admin1",
      request_types: { name: "Instalación de Software" },
      profiles: { full_name: "Carlos López", email: "carlos.lopez@empresa.com" }
    },
    {
      id: "req4",
      requester_id: "user4",
      request_type_id: "6",
      title: "Reseteo de contraseña de dominio",
      description: "Olvidé mi contraseña del dominio corporativo y necesito resetearla",
      status: "pending",
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      closed_at: null,
      response: null,
      responded_by: null,
      request_types: { name: "Cambio de Contraseña" },
      profiles: { full_name: "Ana Martínez", email: "ana.martinez@empresa.com" }
    },
    {
      id: "req5",
      requester_id: "user5",
      request_type_id: "8",
      title: "Acceso a base de datos MySQL",
      description: "Requiero acceso de solo lectura a la BD de reportes para generar dashboards",
      status: "in_progress",
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      closed_at: null,
      response: null,
      responded_by: null,
      request_types: { name: "Acceso a Base de Datos" },
      profiles: { full_name: "Roberto Silva", email: "roberto.silva@empresa.com" }
    },
    {
      id: "req6",
      requester_id: "user6",
      request_type_id: "7",
      title: "Respaldo de proyecto crítico",
      description: "Necesito un respaldo completo del proyecto X antes de la migración",
      status: "closed",
      created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      closed_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      response: "Respaldo completado exitosamente. Los archivos están disponibles en el storage seguro.",
      responded_by: "admin1",
      request_types: { name: "Respaldo de Datos" },
      profiles: { full_name: "Patricia Morales", email: "patricia.morales@empresa.com" }
    },
  ];

  const examplePendingUsers = [
    {
      id: "pending1",
      user_id: "pending1",
      full_name: "Pedro Sánchez",
      email: "pedro.sanchez@empresa.com",
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      role: "external_user"
    },
    {
      id: "pending2",
      user_id: "pending2",
      full_name: "Laura Rodríguez",
      email: "laura.rodriguez@empresa.com",
      created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      role: "cell_member"
    },
  ];

  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<Request[]>(exampleRequests);
  const [requestTypes, setRequestTypes] = useState<RequestType[]>(exampleRequestTypes);
  const [newTypeName, setNewTypeName] = useState("");
  const [selectedTypeToDelete, setSelectedTypeToDelete] = useState<string | null>(null);
  const [openConfirmDeleteType, setOpenConfirmDeleteType] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [openNewType, setOpenNewType] = useState(false);
  const [openResponse, setOpenResponse] = useState(false);
  const [openInProgress, setOpenInProgress] = useState(false);
  const [inProgressMessage, setInProgressMessage] = useState("");
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [usersMap, setUsersMap] = useState<Record<string, any>>({});
  const [usersList, setUsersList] = useState<any[]>([]);
  const [openManageUsers, setOpenManageUsers] = useState(false);
  const [selectedUserToDelete, setSelectedUserToDelete] = useState<number | null>(null);
  const [openConfirmDeleteUser, setOpenConfirmDeleteUser] = useState(false);
  const [openMessages, setOpenMessages] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [openConfirmClose, setOpenConfirmClose] = useState(false);

  useEffect(() => {
    // init sequence: check admin first, then load data
    const init = async () => {
      const isAdminRes = await checkAdmin();
      fetchRequests();
      fetchRequestTypes();
      // fetch pending users only if admin
      if (isAdminRes) {
        fetchPendingUsers();
        fetchUsers();
      }
    };
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAdmin = async () => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      if (!token) {
        setIsAdmin(false);
        return false;
      }
      const res = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        setIsAdmin(false);
        return false;
      }
      const user = await res.json();
      // set isAdmin true if role contains 'miembro' or 'célula' (tolerant to accents/variants)
      const roleStr = (user.role || "").toString().toLowerCase();
      const isAdminUser = roleStr.includes("miembro") || roleStr.includes("celula") || roleStr.includes("célula");
      setIsAdmin(isAdminUser);
      return isAdminUser;
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
      return false;
    }
  };

  const fetchPendingUsers = async () => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
  // include trailing slash to avoid 307 Temporary Redirect from FastAPI (which registers /users/)
  const res = await fetch(`${API_BASE}/users/?pending=true`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error fetching users");
      const data = await res.json();
      setPendingUsers(data || []);
    } catch (error: any) {
      console.error("Error fetching pending users:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      // include trailing slash to avoid 307
      const res = await fetch(`${API_BASE}/users/`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error fetching users");
      const data = await res.json();
      // build map id -> user
      const map: Record<string, any> = {};
      (data || []).forEach((u: any) => {
        map[String(u.id)] = u;
      });
      setUsersMap(map);
      setUsersList(data || []);
    } catch (err) {
      console.error("Error fetching users list:", err);
    }
  };

  const handleAskDeleteUser = (userId: number) => {
    setSelectedUserToDelete(userId);
    setOpenConfirmDeleteUser(true);
  };

  const doDeleteUser = async () => {
    if (!selectedUserToDelete) return;
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/users/${selectedUserToDelete}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Error deleting user");
      }
      toast.success("Usuario eliminado");
      setSelectedUserToDelete(null);
      setOpenConfirmDeleteUser(false);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error eliminando usuario");
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/users/${userId}/approve`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error approving user");
      toast.success("Usuario aprobado exitosamente");
      fetchPendingUsers();
    } catch (error: any) {
      toast.error("Error al aprobar usuario: " + error.message);
      console.error(error);
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/users/${userId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error deleting user");
      toast.success("Usuario rechazado");
      fetchPendingUsers();
    } catch (error: any) {
      toast.error("Error al rechazar usuario");
      console.error(error);
    }
  };

  const fetchRequests = async () => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      // include trailing slash to avoid 307 redirect
      const res = await fetch(`${API_BASE}/requests/`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error fetching requests");
      const data = await res.json();
      setRequests(data as any || []);
    } catch (error: any) {
      toast.error("Error al cargar solicitudes");
    } finally {
      setLoading(false);
    }
  };

  const fetchRequestTypes = async () => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      // include trailing slash to avoid 307 redirect
      const res = await fetch(`${API_BASE}/request_types/`);
      if (!res.ok) throw new Error("Error fetching request types");
      const data = await res.json();
      setRequestTypes(data || []);
    } catch (error: any) {
      toast.error("Error al cargar tipos de solicitudes");
    }
  };

  const handleAddRequestType = async () => {
    if (!newTypeName.trim()) {
      toast.error("El nombre es requerido");
      return;
    }

    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      // include trailing slash to avoid 307 redirect
      const res = await fetch(`${API_BASE}/request_types/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newTypeName }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Error al crear tipo");
      }
      toast.success("Tipo de solicitud creado");
      setNewTypeName("");
      setOpenNewType(false);
      fetchRequestTypes();
    } catch (error: any) {
      toast.error(error.message || "Error al crear tipo");
    }
  };

  const handleAskDeleteType = (typeId: string) => {
    setSelectedTypeToDelete(typeId);
    setOpenConfirmDeleteType(true);
  };

  const doDeleteType = async () => {
    if (!selectedTypeToDelete) return;
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/request_types/${selectedTypeToDelete}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status !== 204) throw new Error("Error eliminando tipo");
      toast.success("Tipo eliminado");
      setSelectedTypeToDelete(null);
      setOpenConfirmDeleteType(false);
      fetchRequestTypes();
    } catch (err) {
      console.error(err);
      toast.error("Error eliminando tipo");
    }
  };

  const handleUpdateStatus = async (requestId: string, newStatus: "pending" | "in_progress" | "closed") => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Error updating status");
      toast.success("Estado actualizado");
      fetchRequests();
    } catch (error: any) {
      toast.error("Error al actualizar estado");
    }
  };

  // open confirm dialog to close request
  const handleCloseRequest = () => {
    if (!selectedRequest) {
      toast.error("No hay solicitud seleccionada");
      return;
    }
    setOpenConfirmClose(true);
  };

  const doCloseRequest = async () => {
    if (!selectedRequest) return;
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const payload: any = { status: "closed", closed_at: new Date().toISOString() };
      // if responseText exists (from earlier flows), include it
      if (responseText && responseText.trim()) payload.response = responseText;
      const res = await fetch(`${API_BASE}/requests/${selectedRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Error closing request");
      toast.success("Solicitud cerrada");
      setResponseText("");
      setSelectedRequest(null);
      setOpenConfirmClose(false);
      setOpenMessages(false);
      fetchRequests();
    } catch (error: any) {
      toast.error("Error al cerrar solicitud");
    }
  };

  const handleMarkInProgress = async () => {
    if (!selectedRequest || !inProgressMessage.trim()) {
      toast.error("El mensaje es requerido para marcar en proceso");
      return;
    }

    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      // create a message and update status atomically via the messages endpoint
      const res = await fetch(`${API_BASE}/requests/${selectedRequest.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: inProgressMessage, status: "in_progress" }),
      });
      if (!res.ok) throw new Error("Error updating request");
      toast.success("Solicitud marcada como En Proceso y mensaje enviado");
      setInProgressMessage("");
      setSelectedRequest(null);
      setOpenInProgress(false);
      fetchRequests();
    } catch (error: any) {
      toast.error("Error al marcar en proceso");
      console.error(error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: Clock },
      in_progress: { color: "bg-blue-100 text-blue-800 border-blue-300", icon: FileText },
      closed: { color: "bg-green-100 text-green-800 border-green-300", icon: CheckCircle2 }
    };
    
    const { color, icon: Icon } = variants[status] || variants.pending;
    const labels: Record<string, string> = {
      pending: "Pendiente",
      in_progress: "En Proceso",
      closed: "Cerrada"
    };

    return (
      <Badge variant="outline" className={`${color} gap-1`}>
        <Icon className="w-3 h-3" />
        {labels[status]}
      </Badge>
    );
  };

  const RequestCard = ({ request }: { request: Request }) => (
    <Card className="hover:shadow-lg transition-all duration-300" onClick={() => {
      // open message history for in_progress and closed requests
      if (request.status === "in_progress" || request.status === "closed") {
        setSelectedRequest(request);
        setOpenMessages(true);
        fetchMessages(request.id);
      }
    }}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{request.title}</CardTitle>
            <CardDescription>
              <span className="font-medium text-primary">{(requestTypes.find(t => t.id === request.request_type_id)?.name) || request.request_types?.name || (request as any).request_type?.name}</span>
            </CardDescription>
          </div>
          {getStatusBadge(request.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-foreground">{request.description}</p>
        
        <div className="pt-4 border-t space-y-2">
          {(() => {
            const requester = usersMap[String(request.requester_id)] || request.profiles || (request as any).requester;
            const requesterName = requester?.full_name || requester?.name || "Sin nombre";
            const requesterEmail = requester?.email || "";
            return (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Solicitante:</span>
                  <span className="font-medium">{requesterName}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Correo:</span>
                  <span className="font-medium">{requesterEmail}</span>
                </div>
              </>
            );
          })()}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Fecha:</span>
            <span className="font-medium">
              {new Date(request.created_at).toLocaleDateString('es-CL')}
            </span>
          </div>
        </div>

        {request.status !== "closed" && (
          <div className="flex gap-2 pt-4">
            {request.status === "pending" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSelectedRequest(request);
                  setInProgressMessage("");
                  setOpenInProgress(true);
                }}
                className="flex-1"
              >
                Marcar En Proceso
              </Button>
            )}
            {request.status !== "pending" && (
              <Button
                size="sm"
                variant="gradient"
                onClick={() => {
                  // Open unified dialog to view messages and optionally close the request
                  setSelectedRequest(request);
                  // load messages for this request
                  fetchMessages(request.id);
                  setOpenMessages(true);
                }}
                className="flex-1"
              >
                Ver Solicitud
              </Button>
            )}
          </div>
        )}

        {request.status === "closed" && request.response && (
          <div className="pt-4 border-t space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Respuesta:</p>
            <p className="text-sm bg-muted p-3 rounded-lg">{request.response}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const fetchMessages = async (requestId: string) => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/requests/${requestId}/messages`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error fetching messages");
      const data = await res.json();
      setMessages(data || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!selectedRequest) return;
    if (!newMessage.trim()) {
      toast.error("Escribe un mensaje");
      return;
    }
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/requests/${selectedRequest.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: newMessage }),
      });
      if (!res.ok) throw new Error("Error sending message");
      const m = await res.json();
      setMessages(prev => [...prev, m]);
      setNewMessage("");
      // refresh requests list to show updated response field
      fetchRequests();
    } catch (err) {
      console.error(err);
      toast.error("Error al enviar mensaje");
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const pendingRequests = requests.filter(r => r.status === "pending");
  const inProgressRequests = requests.filter(r => r.status === "in_progress");
  const closedRequests = requests.filter(r => r.status === "closed");

  return (
    <Layout>
      <div className="space-y-6">
        {isAdmin && pendingUsers.length > 0 && (
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Usuarios Pendientes de Aprobación
              </CardTitle>
              <CardDescription>
                Revisa y aprueba nuevas cuentas de usuario
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingUsers.map((user) => (
                  <Card key={user.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-medium">{user.full_name || "Sin nombre"}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className="text-xs">{user.role}</Badge>
                          <span>•</span>
                          <span>{new Date(user.created_at).toLocaleDateString("es-ES")}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApproveUser(user.id)}
                          className="gap-1"
                        >
                          <UserCheck className="w-4 h-4" />
                          Aprobar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRejectUser(user.id)}
                          className="gap-1"
                        >
                          <UserX className="w-4 h-4" />
                          Rechazar
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Panel de Control</h2>
            <p className="text-muted-foreground">Gestión de solicitudes de infraestructura</p>
          </div>
          <div className="flex items-center gap-2">
          <Dialog open={openNewType} onOpenChange={setOpenNewType}>
            <DialogTrigger asChild>
              <Button variant="gradient" className="gap-2">
                <Plus className="w-4 h-4" />
                Gestionar tipos de solicitudes
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Gestionar tipos de solicitudes</DialogTitle>
                <DialogDescription>
                  Lista de tipos existentes. Puedes eliminar un tipo o crear uno nuevo.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Tipos existentes</h3>
                  <div className="space-y-2">
                    {requestTypes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No hay tipos definidos</p>
                    ) : (
                      requestTypes.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-2 border rounded">
                          <div>{t.name}</div>
                          <Button size="sm" variant="destructive" onClick={() => handleAskDeleteType(t.id)}>
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <h3 className="text-sm font-medium">Crear nuevo tipo</h3>
                  <Label htmlFor="type-name">Nombre</Label>
                  <Input id="type-name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} placeholder="Ej: Solicitud de VPN" />
                  <Button onClick={handleAddRequestType} variant="gradient" className="w-full">Crear Tipo</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          {isAdmin && (
            <Dialog open={openManageUsers} onOpenChange={setOpenManageUsers}>
              <DialogTrigger asChild>
                <Button variant="default" className="gap-2">
                  <Users className="w-4 h-4" />
                  Gestionar usuarios
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Gestionar usuarios</DialogTitle>
                  <DialogDescription>Lista de usuarios registrados. Puedes eliminar usuarios (no se permitirá eliminar si tienen solicitudes).</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {usersList.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No hay usuarios registrados</p>
                  ) : (
                    usersList.map((u) => (
                      <div key={u.id} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <div className="font-medium">{u.full_name}</div>
                          <div className="text-sm text-muted-foreground">{u.email}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{u.role}</Badge>
                          <Button size="sm" variant="destructive" onClick={() => handleAskDeleteUser(u.id)}>
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}
          </div>
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending" className="gap-2">
              <Clock className="w-4 h-4" />
              Pendientes ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="in_progress" className="gap-2">
              <FileText className="w-4 h-4" />
              En Proceso ({inProgressRequests.length})
            </TabsTrigger>
            <TabsTrigger value="closed" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Cerradas ({closedRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {pendingRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Clock className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No hay solicitudes pendientes</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="in_progress" className="space-y-4">
            {inProgressRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No hay solicitudes en proceso</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {inProgressRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="closed" className="space-y-4">
            {closedRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CheckCircle2 className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No hay solicitudes cerradas</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {closedRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* openResponse dialog removed - closing is now handled inside the unified messages dialog */}

      <Dialog open={openInProgress} onOpenChange={setOpenInProgress}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Marcar En Proceso</DialogTitle>
            <DialogDescription>
              Escribe un breve mensaje que será mostrado al solicitante.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="inprogress-message">Mensaje</Label>
              <Textarea
                id="inprogress-message"
                value={inProgressMessage}
                onChange={(e) => setInProgressMessage(e.target.value)}
                placeholder="Ej: Estamos revisando tu solicitud, te contactaremos pronto..."
                rows={4}
              />
            </div>
            <Button onClick={handleMarkInProgress} variant="gradient" className="w-full">
              Enviar y Marcar En Proceso
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={openMessages} onOpenChange={setOpenMessages}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Historial de Mensajes</DialogTitle>
            <DialogDescription>
              Conversación entre solicitante y administrador
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-muted-foreground">No hay mensajes</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-2 rounded border">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{m.sender_full_name || (m.sender_id === (selectedRequest?.requester_id) ? 'Solicitante' : 'Admin')}</span>
                      <span>{new Date(m.created_at).toLocaleString('es-CL')}</span>
                    </div>
                    <div className="mt-1">
                      <p className="text-sm">{m.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            {isAdmin && (
              <div className="space-y-4">
                {/* New message box for admins, only if request not closed */}
                {selectedRequest?.status !== "closed" ? (
                  <div className="space-y-2">
                    <Label htmlFor="new-message">Nuevo mensaje</Label>
                    <Textarea id="new-message" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} rows={4} />
                    <Button onClick={sendMessage} variant="gradient" className="w-full">Enviar</Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Esta solicitud está cerrada. No se pueden enviar mensajes.</p>
                )}

                {/* Close button: opens a styled confirm dialog */}
                {selectedRequest?.status !== "closed" && (
                  <div className="pt-4 border-t">
                    <Button onClick={handleCloseRequest} variant="destructive" className="w-full">Cerrar Solicitud</Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={openConfirmClose} onOpenChange={setOpenConfirmClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar cierre</DialogTitle>
            <DialogDescription>
              ¿Estás seguro que quieres cerrar esta solicitud? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="default" onClick={() => setOpenConfirmClose(false)} className="flex-1">Cancelar</Button>
            <Button variant="destructive" onClick={doCloseRequest} className="flex-1">Cerrar Solicitud</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={openConfirmDeleteType} onOpenChange={setOpenConfirmDeleteType}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Seguro quieres eliminar este tipo de solicitud? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="default" onClick={() => setOpenConfirmDeleteType(false)} className="flex-1">Cancelar</Button>
            <Button variant="destructive" onClick={doDeleteType} className="flex-1">Eliminar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={openConfirmDeleteUser} onOpenChange={setOpenConfirmDeleteUser}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Seguro quieres eliminar este usuario? No se podrá eliminar si tiene solicitudes existentes.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="default" onClick={() => setOpenConfirmDeleteUser(false)} className="flex-1">Cancelar</Button>
            <Button variant="destructive" onClick={doDeleteUser} className="flex-1">Eliminar usuario</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Dashboard;
