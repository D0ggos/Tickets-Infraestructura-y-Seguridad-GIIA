import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Plus, CheckCircle2, Clock, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

type RequestType = { id: string; name: string; is_active: boolean };

const UserRequests = () => {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<Request[]>([]);
  const [requestTypes, setRequestTypes] = useState<RequestType[]>([]);
  const [openNewRequest, setOpenNewRequest] = useState(false);
  const [openMessages, setOpenMessages] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [userNewMessage, setUserNewMessage] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
    fetchUserRequests(API_BASE);
    fetchRequestTypes(API_BASE);
    // realtime subscriptions removed; rely on fetch polling / manual refresh
  }, []);

  const fetchUserRequests = async (API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000") => {
    try {
      const token = localStorage.getItem("access_token");
      // include trailing slash to avoid 307 Temporary Redirect
      const res = await fetch(`${API_BASE}/requests/?mine=true`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Error fetching requests");
      const data = await res.json();
      setRequests(data || []);
    } catch (error: any) {
      toast.error("Error al cargar solicitudes");
    } finally {
      setLoading(false);
    }
  };

  const fetchRequestTypes = async (API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000") => {
    try {
      // include trailing slash to avoid 307 Temporary Redirect
      const res = await fetch(`${API_BASE}/request_types/`);
      if (!res.ok) throw new Error("Error fetching request types");
      const data = await res.json();
      setRequestTypes(data || []);
    } catch (error: any) {
      toast.error("Error al cargar tipos de solicitudes");
    }
  };

  const handleCreateRequest = async () => {
    if (!title.trim() || !description.trim() || !selectedType) {
      toast.error("Todos los campos son requeridos");
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      // include trailing slash to avoid 307 Temporary Redirect
      const res = await fetch(`${API_BASE}/requests/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, description, request_type_id: selectedType }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Error al crear solicitud");
      }
      toast.success("Solicitud creada exitosamente");
      setTitle("");
      setDescription("");
      setSelectedType("");
      setOpenNewRequest(false);
      fetchUserRequests();
    } catch (error: any) {
      toast.error(error.message || "Error al crear solicitud");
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
    <Card className="hover:shadow-lg transition-all duration-300" onClick={() => fetchMessages(request)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{request.title}</CardTitle>
            <CardDescription>
              <span className="font-medium text-primary">{request.request_types?.name}</span>
            </CardDescription>
          </div>
          {getStatusBadge(request.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-foreground">{request.description}</p>
        
        <div className="pt-4 border-t space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Fecha de creación:</span>
            <span className="font-medium">
              {new Date(request.created_at).toLocaleDateString('es-CL')}
            </span>
          </div>
          {request.closed_at && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Fecha de cierre:</span>
              <span className="font-medium">
                {new Date(request.closed_at).toLocaleDateString('es-CL')}
              </span>
            </div>
          )}
        </div>

        {request.response && (
          <div className="pt-4 border-t space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Respuesta:</p>
            <p className="text-sm bg-muted p-3 rounded-lg">{request.response}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const fetchMessages = async (request: Request) => {
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/requests/${request.id}/messages`, { headers: { Authorization: `Bearer ${token}` } });
      let data = [] as any[];
      if (res.ok) data = await res.json();
      // include initial user message (request.description) if present
      const result: any[] = [];
      if (request.description) {
        // In the user's view, show the requester's full name and mark it as (Tú)
        const requesterName = request.profiles?.full_name ? `${request.profiles.full_name} (Tú)` : 'Solicitante (Tú)';
        result.push({ id: -1, request_id: request.id, sender_full_name: requesterName, sender_email: request.profiles?.email || '', message: request.description, created_at: request.created_at });
      }
      // append fetched messages, avoiding duplicates by message text
      const seen = new Set(result.map(m => m.message));
      (data || []).forEach(m => {
        if (!seen.has(m.message)) {
          result.push(m);
          seen.add(m.message);
        }
      });
      // include request.response if exists and not already present
      if (request.response && !seen.has(request.response)) {
        result.push({ id: -2, request_id: request.id, sender_full_name: 'Administrador', sender_email: '', message: request.response, created_at: request.updated_at || request.closed_at || new Date().toISOString() });
      }
      setMessages(result);
      setSelectedRequest(request);
      setOpenMessages(true);
    } catch (err) {
      console.error('Error fetching messages', err);
      setMessages([]);
      setSelectedRequest(request);
      setOpenMessages(true);
    }
  };

  const sendUserMessage = async () => {
    if (!selectedRequest) return;
    if (selectedRequest.status === 'closed') {
      toast.error('No puedes enviar mensajes a una solicitud cerrada');
      return;
    }
    if (!userNewMessage || userNewMessage.trim().length < 3) {
      toast.error("Escribe un mensaje de al menos 3 caracteres");
      return;
    }
    try {
      const API_BASE = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE}/requests/${selectedRequest.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: userNewMessage }),
      });
      if (!res.ok) throw new Error("Error al enviar mensaje");
      const m = await res.json();
      setMessages(prev => [...prev, m]);
      setUserNewMessage("");
      // refresh requests to reflect updated response
      const API_BASE2 = (import.meta as any).env.VITE_API_BASE || "http://localhost:8000";
      const token2 = localStorage.getItem("access_token");
      const r = await fetch(`${API_BASE2}/requests/?mine=true`, { headers: { Authorization: `Bearer ${token2}` } });
      if (r.ok) {
        const data = await r.json();
        setRequests(data || []);
      }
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

  const openRequests = requests.filter(r => r.status !== "closed");
  const closedRequests = requests.filter(r => r.status === "closed");

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Mis Solicitudes</h2>
            <p className="text-muted-foreground">Administra tus solicitudes de infraestructura</p>
          </div>
          <Dialog open={openNewRequest} onOpenChange={setOpenNewRequest}>
            <DialogTrigger asChild>
              <Button variant="gradient" className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Solicitud
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Nueva Solicitud</DialogTitle>
                <DialogDescription>
                  Completa el formulario para enviar una solicitud a la célula de Infraestructura
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="request-type">Tipo de Solicitud</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger id="request-type">
                      <SelectValue placeholder="Selecciona un tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {requestTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="request-title">Título</Label>
                  <Input
                    id="request-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Título breve de la solicitud"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="request-description">Descripción</Label>
                  <Textarea
                    id="request-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe detalladamente tu solicitud..."
                    rows={6}
                  />
                </div>
                <Button onClick={handleCreateRequest} variant="gradient" className="w-full">
                  Crear Solicitud
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="open" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="open" className="gap-2">
              <FileText className="w-4 h-4" />
              En Proceso ({openRequests.length})
            </TabsTrigger>
            <TabsTrigger value="closed" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Cerradas ({closedRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="open" className="space-y-4">
            {openRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No tienes solicitudes en proceso</p>
                  <p className="text-sm text-muted-foreground mt-2">Crea una nueva solicitud para comenzar</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {openRequests.map(request => (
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
                  <p className="text-muted-foreground">No tienes solicitudes cerradas</p>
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
                  messages.map((m) => {
                    const isRequester = selectedRequest && m.sender_id === selectedRequest.requester_id;
                    const displayName = isRequester
                      ? `${selectedRequest?.profiles?.full_name || m.sender_full_name || 'Tú'} (Tú)`
                      : (m.sender_full_name || 'Administrador');
                    return (
                      <div key={m.id} className="p-2 rounded border">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{displayName}</span>
                          <span>{new Date(m.created_at).toLocaleString('es-CL')}</span>
                        </div>
                        <div className="mt-1">
                          <p className="text-sm">{m.message}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {selectedRequest?.status !== "closed" ? (
                <div className="space-y-2">
                  <Label htmlFor="user-new-message">Tu mensaje</Label>
                  <Textarea id="user-new-message" value={userNewMessage} onChange={(e) => setUserNewMessage(e.target.value)} rows={4} />
                  <Button onClick={sendUserMessage} variant="gradient" className="w-full">Enviar</Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Esta solicitud está cerrada. No puedes enviar mensajes.</p>
              )}
            </div>
          </DialogContent>
        </Dialog>
    </Layout>
  );
};

export default UserRequests;
