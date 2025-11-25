import { useState, useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster, toast } from 'sonner';
import { Menu, X, LayoutDashboard, Folder, CheckSquare, Users, Mail, MessageSquare, Settings, LogOut, Plus, Edit2, Trash2, Send, Globe, Palette, Smartphone, Lightbulb, ArrowRight, CheckCircle, TrendingUp, Award, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success(isRegister ? 'Conta criada com sucesso!' : 'Login realizado!');
      onLogin(data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erro ao autenticar');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md" data-testid="login-card">
        <CardHeader>
          <CardTitle className="text-2xl">{isRegister ? 'Criar Conta' : 'Admin Login'}</CardTitle>
          <CardDescription>Painel Administrativo da Agência</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  data-testid="name-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                data-testid="email-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                data-testid="password-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading} data-testid="submit-button">
              {loading ? 'Aguarde...' : (isRegister ? 'Criar Conta' : 'Entrar')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setIsRegister(!isRegister)}
              data-testid="toggle-auth-button"
            >
              {isRegister ? 'Já tem conta? Faça login' : 'Criar nova conta'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Dashboard({ user }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await api.get('/stats');
      setStats(data);
    } catch (error) {
      toast.error('Erro ao carregar estatísticas');
    }
  };

  const statCards = [
    { title: 'Projetos', value: stats?.projects || 0, icon: Folder, color: 'bg-blue-500' },
    { title: 'Tarefas', value: stats?.tasks || 0, icon: CheckSquare, color: 'bg-green-500' },
    { title: 'Tarefas Pendentes', value: stats?.pending_tasks || 0, icon: CheckSquare, color: 'bg-yellow-500' },
    { title: 'Contatos', value: stats?.contacts || 0, icon: Mail, color: 'bg-purple-500' },
    { title: 'Não Respondidos', value: stats?.unread_contacts || 0, icon: Mail, color: 'bg-red-500' },
    { title: 'Equipe', value: stats?.team_members || 0, icon: Users, color: 'bg-indigo-500' }
  ];

  return (
    <div data-testid="dashboard">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, idx) => (
          <Card key={idx} data-testid={`stat-card-${idx}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`${stat.color} p-2 rounded-lg text-white`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Projects() {
  const [projects, setProjects] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'pending', start_date: '', end_date: '' });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      toast.error('Erro ao carregar projetos');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, formData);
        toast.success('Projeto atualizado!');
      } else {
        await api.post('/projects', formData);
        toast.success('Projeto criado!');
      }
      setShowDialog(false);
      setEditingProject(null);
      setFormData({ name: '', description: '', status: 'pending', start_date: '', end_date: '' });
      loadProjects();
    } catch (error) {
      toast.error('Erro ao salvar projeto');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deseja excluir este projeto?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Projeto excluído');
      loadProjects();
    } catch (error) {
      toast.error('Erro ao excluir projeto');
    }
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description,
      status: project.status,
      start_date: project.start_date || '',
      end_date: project.end_date || ''
    });
    setShowDialog(true);
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800'
  };

  const statusLabels = {
    pending: 'Pendente',
    in_progress: 'Em Andamento',
    completed: 'Concluído'
  };

  return (
    <div data-testid="projects-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestão de Projetos</h1>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingProject(null); setFormData({ name: '', description: '', status: 'pending', start_date: '', end_date: '' }); }} data-testid="new-project-button">
              <Plus className="h-4 w-4 mr-2" /> Novo Projeto
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="project-dialog">
            <DialogHeader>
              <DialogTitle>{editingProject ? 'Editar Projeto' : 'Novo Projeto'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required data-testid="project-name-input" />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required data-testid="project-description-input" />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger data-testid="project-status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="in_progress">Em Andamento</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Data Início</Label>
                  <Input id="start_date" type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} data-testid="project-start-date-input" />
                </div>
                <div>
                  <Label htmlFor="end_date">Data Fim</Label>
                  <Input id="end_date" type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} data-testid="project-end-date-input" />
                </div>
              </div>
              <Button type="submit" className="w-full" data-testid="save-project-button">Salvar</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-4">
        {projects.map((project) => (
          <Card key={project.id} data-testid={`project-card-${project.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{project.name}</CardTitle>
                  <CardDescription>{project.description}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(project)} data-testid={`edit-project-${project.id}`}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(project.id)} data-testid={`delete-project-${project.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <Badge className={statusColors[project.status]}>{statusLabels[project.status]}</Badge>
                <div className="text-sm text-gray-500">
                  {project.start_date && `Início: ${project.start_date}`}
                  {project.end_date && ` | Fim: ${project.end_date}`}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({ project_id: '', title: '', description: '', assigned_to: '' });

  useEffect(() => {
    loadTasks();
    loadProjects();
    loadUsers();
  }, []);

  const loadTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (error) {
      toast.error('Erro ao carregar tarefas');
    }
  };

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      console.error('Erro ao carregar projetos');
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      console.error('Erro ao carregar usuários');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, formData);
        toast.success('Tarefa atualizada!');
      } else {
        await api.post('/tasks', formData);
        toast.success('Tarefa criada!');
      }
      setShowDialog(false);
      setEditingTask(null);
      setFormData({ project_id: '', title: '', description: '', assigned_to: '' });
      loadTasks();
    } catch (error) {
      toast.error('Erro ao salvar tarefa');
    }
  };

  const toggleStatus = async (task) => {
    try {
      await api.put(`/tasks/${task.id}`, { status: task.status === 'pending' ? 'completed' : 'pending' });
      loadTasks();
    } catch (error) {
      toast.error('Erro ao atualizar tarefa');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deseja excluir esta tarefa?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Tarefa excluída');
      loadTasks();
    } catch (error) {
      toast.error('Erro ao excluir tarefa');
    }
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setFormData({
      project_id: task.project_id,
      title: task.title,
      description: task.description,
      assigned_to: task.assigned_to || ''
    });
    setShowDialog(true);
  };

  return (
    <div data-testid="tasks-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestão de Tarefas</h1>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingTask(null); setFormData({ project_id: '', title: '', description: '', assigned_to: '' }); }} data-testid="new-task-button">
              <Plus className="h-4 w-4 mr-2" /> Nova Tarefa
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="task-dialog">
            <DialogHeader>
              <DialogTitle>{editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="project_id">Projeto</Label>
                <Select value={formData.project_id} onValueChange={(value) => setFormData({ ...formData, project_id: value })} required>
                  <SelectTrigger data-testid="task-project-select">
                    <SelectValue placeholder="Selecione um projeto" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="title">Título</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required data-testid="task-title-input" />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required data-testid="task-description-input" />
              </div>
              <div>
                <Label htmlFor="assigned_to">Atribuir a</Label>
                <Select value={formData.assigned_to} onValueChange={(value) => setFormData({ ...formData, assigned_to: value })}>
                  <SelectTrigger data-testid="task-assigned-select">
                    <SelectValue placeholder="Selecione um membro" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" data-testid="save-task-button">Salvar</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-4">
        {tasks.map((task) => {
          const project = projects.find(p => p.id === task.project_id);
          const assignedUser = users.find(u => u.id === task.assigned_to);
          return (
            <Card key={task.id} data-testid={`task-card-${task.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => toggleStatus(task)}
                      className="mt-1 h-5 w-5 cursor-pointer"
                      data-testid={`task-checkbox-${task.id}`}
                    />
                    <div>
                      <CardTitle className={task.status === 'completed' ? 'line-through text-gray-400' : ''}>{task.title}</CardTitle>
                      <CardDescription>{task.description}</CardDescription>
                      <div className="mt-2 text-sm text-gray-500">
                        Projeto: {project?.name || 'N/A'} {assignedUser && `| Atribuído: ${assignedUser.name}`}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(task)} data-testid={`edit-task-${task.id}`}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)} data-testid={`delete-task-${task.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Team() {
  const [users, setUsers] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      toast.error('Erro ao carregar equipe');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deseja excluir este usuário?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Usuário excluído');
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erro ao excluir usuário');
    }
  };

  const roleColors = {
    admin: 'bg-red-100 text-red-800',
    member: 'bg-blue-100 text-blue-800'
  };

  const roleLabels = {
    admin: 'Administrador',
    member: 'Membro'
  };

  return (
    <div data-testid="team-page">
      <h1 className="text-3xl font-bold mb-6">Gestão de Equipe</h1>
      <div className="grid gap-4">
        {users.map((user) => (
          <Card key={user.id} data-testid={`user-card-${user.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{user.name}</CardTitle>
                  <CardDescription>{user.email}</CardDescription>
                </div>
                <div className="flex gap-2 items-center">
                  <Badge className={roleColors[user.role]}>{roleLabels[user.role]}</Badge>
                  {currentUser.role === 'admin' && user.id !== currentUser.id && (
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(user.id)} data-testid={`delete-user-${user.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Contacts() {
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const { data } = await api.get('/contacts');
      setContacts(data);
    } catch (error) {
      toast.error('Erro ao carregar contatos');
    }
  };

  const toggleResponded = async (contact) => {
    try {
      await api.put(`/contacts/${contact.id}?responded=${!contact.responded}`);
      loadContacts();
    } catch (error) {
      toast.error('Erro ao atualizar contato');
    }
  };

  return (
    <div data-testid="contacts-page">
      <h1 className="text-3xl font-bold mb-6">Formulários de Contato</h1>
      <div className="grid gap-4">
        {contacts.map((contact) => (
          <Card key={contact.id} data-testid={`contact-card-${contact.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {contact.name}
                    {!contact.responded && <Badge className="bg-red-500">Novo</Badge>}
                  </CardTitle>
                  <CardDescription>{contact.email}</CardDescription>
                </div>
                <Button
                  variant={contact.responded ? "outline" : "default"}
                  size="sm"
                  onClick={() => toggleResponded(contact)}
                  data-testid={`toggle-responded-${contact.id}`}
                >
                  {contact.responded ? 'Marcar como não respondido' : 'Marcar como respondido'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{contact.message}</p>
              <p className="text-xs text-gray-500 mt-2">
                Recebido em: {new Date(contact.created_at).toLocaleString('pt-BR')}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Messages() {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({ recipient_id: '', content: '' });
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadMessages();
    loadUsers();
  }, []);

  const loadMessages = async () => {
    try {
      const { data } = await api.get('/messages');
      setMessages(data);
    } catch (error) {
      toast.error('Erro ao carregar mensagens');
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.filter(u => u.id !== currentUser.id));
    } catch (error) {
      console.error('Erro ao carregar usuários');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/messages', formData);
      toast.success('Mensagem enviada!');
      setShowDialog(false);
      setFormData({ recipient_id: '', content: '' });
      loadMessages();
    } catch (error) {
      toast.error('Erro ao enviar mensagem');
    }
  };

  return (
    <div data-testid="messages-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sistema de Mensagens</h1>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button data-testid="new-message-button">
              <Send className="h-4 w-4 mr-2" /> Nova Mensagem
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="message-dialog">
            <DialogHeader>
              <DialogTitle>Nova Mensagem</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="recipient_id">Para</Label>
                <Select value={formData.recipient_id} onValueChange={(value) => setFormData({ ...formData, recipient_id: value })} required>
                  <SelectTrigger data-testid="message-recipient-select">
                    <SelectValue placeholder="Selecione um destinatário" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="content">Mensagem</Label>
                <Textarea id="content" value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} required data-testid="message-content-input" />
              </div>
              <Button type="submit" className="w-full" data-testid="send-message-button">Enviar</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-4">
        {messages.map((message) => {
          const isReceived = message.recipient_id === currentUser.id;
          return (
            <Card key={message.id} className={isReceived ? 'border-l-4 border-blue-500' : ''} data-testid={`message-card-${message.id}`}>
              <CardHeader>
                <CardTitle className="text-sm">
                  {isReceived ? `De: ${message.sender_name}` : `Para: ${users.find(u => u.id === message.recipient_id)?.name || 'Usuário'}`}
                </CardTitle>
                <CardDescription>{new Date(message.created_at).toLocaleString('pt-BR')}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{message.content}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [formData, setFormData] = useState({ admin_email: '', company_name: '', contact_email: '' });
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data);
      setFormData({
        admin_email: data.admin_email,
        company_name: data.company_name,
        contact_email: data.contact_email
      });
    } catch (error) {
      toast.error('Erro ao carregar configurações');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', formData);
      toast.success('Configurações atualizadas!');
      loadSettings();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erro ao atualizar configurações');
    }
  };

  return (
    <div data-testid="settings-page">
      <h1 className="text-3xl font-bold mb-6">Configurações do Sistema</h1>
      <Card>
        <CardHeader>
          <CardTitle>Configurações Gerais</CardTitle>
          <CardDescription>Ajuste as preferências do sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="company_name">Nome da Empresa</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
                data-testid="company-name-input"
              />
            </div>
            <div>
              <Label htmlFor="admin_email">Email do Administrador</Label>
              <Input
                id="admin_email"
                type="email"
                value={formData.admin_email}
                onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                required
                data-testid="admin-email-input"
              />
            </div>
            <div>
              <Label htmlFor="contact_email">Email de Contato</Label>
              <Input
                id="contact_email"
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                required
                data-testid="contact-email-input"
              />
            </div>
            <Button type="submit" disabled={currentUser.role !== 'admin'} data-testid="save-settings-button">
              {currentUser.role !== 'admin' ? 'Apenas administradores podem alterar' : 'Salvar Configurações'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Website() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/contacts`, formData);
      toast.success('Mensagem enviada com sucesso! Entraremos em contato em breve.');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      toast.error('Erro ao enviar mensagem. Tente novamente.');
    }
    setLoading(false);
  };

  const services = [
    {
      title: 'Sistemas Web Personalizados',
      description: 'Desenvolvemos sistemas sob medida com React, Node.js e Python para automatizar e otimizar seus processos.',
      icon: Globe,
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'APIs & Integrações',
      description: 'Criamos APIs RESTful robustas e integrações com sistemas terceiros para conectar sua operação.',
      icon: Zap,
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Painéis Administrativos',
      description: 'Dashboards completos para gestão de dados, usuários, relatórios e controle total do seu negócio.',
      icon: LayoutDashboard,
      gradient: 'from-orange-500 to-red-500'
    },
    {
      title: 'Banco de Dados & Cloud',
      description: 'Arquitetura escalável com MongoDB, PostgreSQL e deploy em ambientes cloud modernos.',
      icon: Folder,
      gradient: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <div className="min-h-screen" data-testid="public-website">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-xl z-50 border-b border-gray-100 shadow-sm">
        <nav className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Agência Digital
            </h1>
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <a href="#servicos" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Serviços</a>
            <a href="#sobre" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Sobre</a>
            <a href="#contato" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Contato</a>
            <a href="/login" className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-medium">
              Login Admin
            </a>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white mb-8 border border-white/20">
            <CheckCircle className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium">Sistemas Web de Alta Performance</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white leading-tight">
            Desenvolvemos Sistemas<br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              Web Sob Medida
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto">
            Especializados em criar sistemas web completos, APIs robustas e painéis administrativos que automatizam e escalam seu negócio.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a href="#contato" className="group px-8 py-4 bg-white text-blue-600 rounded-xl text-lg font-semibold hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2" data-testid="cta-button">
              Solicitar Orçamento
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="#servicos" className="px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-xl text-lg font-semibold border-2 border-white/20 hover:bg-white/20 transition-all">
              Nossos Sistemas
            </a>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Services Section */}
      <section id="servicos" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold mb-4">
              NOSSAS SOLUÇÕES
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Desenvolvimento Web Completo</h2>
            <p className="text-xl text-gray-600">Sistemas robustos, escaláveis e prontos para produção</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => {
              const Icon = service.icon;
              return (
                <div key={idx} className="group p-8 rounded-2xl bg-white border-2 border-gray-100 hover:border-transparent hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden" data-testid={`service-card-${idx}`}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${service.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-900">{service.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="sobre" className="py-24 px-6 bg-gradient-to-br from-gray-50 to-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-semibold mb-4">
                NOSSA EXPERTISE
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Especialistas em Sistemas Web</h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Somos uma equipe especializada em desenvolvimento de sistemas web complexos, focada em criar soluções tecnológicas que resolvem problemas reais de negócio.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Utilizamos as tecnologias mais modernas do mercado (React, FastAPI, Node.js, MongoDB, PostgreSQL) para entregar sistemas escaláveis, seguros e de alta performance.
              </p>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-6 bg-white rounded-2xl shadow-sm">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                      <Folder className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">50+</div>
                  <div className="text-gray-600 text-sm font-medium">Projetos</div>
                </div>
                <div className="text-center p-6 bg-white rounded-2xl shadow-sm">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">30+</div>
                  <div className="text-gray-600 text-sm font-medium">Clientes</div>
                </div>
                <div className="text-center p-6 bg-white rounded-2xl shadow-sm">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <Award className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">5+</div>
                  <div className="text-gray-600 text-sm font-medium">Anos</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl text-white">
                    <Globe className="h-8 w-8 mb-3" />
                    <h3 className="font-bold text-lg mb-2">Full Stack</h3>
                    <p className="text-sm opacity-90">Front + Backend completo</p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl text-white">
                    <CheckCircle className="h-8 w-8 mb-3" />
                    <h3 className="font-bold text-lg mb-2">Testes & QA</h3>
                    <p className="text-sm opacity-90">Código testado e seguro</p>
                  </div>
                </div>
                <div className="space-y-4 mt-8">
                  <div className="p-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl text-white">
                    <Zap className="h-8 w-8 mb-3" />
                    <h3 className="font-bold text-lg mb-2">Performance</h3>
                    <p className="text-sm opacity-90">Otimização avançada</p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl text-white">
                    <Folder className="h-8 w-8 mb-3" />
                    <h3 className="font-bold text-lg mb-2">Escalável</h3>
                    <p className="text-sm opacity-90">Cresce com seu negócio</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contato" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-green-100 text-green-600 rounded-full text-sm font-semibold mb-4">
              SOLICITE UM ORÇAMENTO
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Vamos Desenvolver Seu Sistema</h2>
            <p className="text-xl text-gray-600">Conte-nos sobre seu projeto e receba uma proposta personalizada</p>
          </div>
          <div className="max-w-2xl mx-auto">
            <Card className="border-2 shadow-xl">
              <CardContent className="pt-8 p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-base font-semibold">Nome Completo</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="contact-name-input"
                      className="h-12 mt-2 border-2 focus:border-blue-500"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-base font-semibold">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      data-testid="contact-email-input"
                      className="h-12 mt-2 border-2 focus:border-blue-500"
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="message" className="text-base font-semibold">Mensagem</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      rows={6}
                      data-testid="contact-message-input"
                      className="mt-2 border-2 focus:border-blue-500"
                      placeholder="Como podemos ajudar?"
                    />
                  </div>
                  <Button type="submit" className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-xl hover:scale-[1.02] transition-all" disabled={loading} data-testid="contact-submit-button">
                    {loading ? 'Enviando...' : (
                      <span className="flex items-center justify-center gap-2">
                        Enviar Mensagem
                        <Send className="h-5 w-5" />
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-400 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold">
                  Agência Digital
                </h3>
              </div>
              <p className="text-gray-300 leading-relaxed">Desenvolvemos sistemas web sob medida com as melhores tecnologias do mercado.</p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-lg">Serviços</h4>
              <ul className="space-y-3 text-gray-300">
                <li><a href="#servicos" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Sistemas Web</a></li>
                <li><a href="#servicos" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />APIs & Integrações</a></li>
                <li><a href="#servicos" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Painéis Admin</a></li>
                <li><a href="#servicos" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Cloud & Database</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-lg">Empresa</h4>
              <ul className="space-y-3 text-gray-300">
                <li><a href="#sobre" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Sobre Nós</a></li>
                <li><a href="#contato" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Contato</a></li>
                <li><a href="/login" className="hover:text-blue-400 transition-colors flex items-center gap-2"><ArrowRight className="h-4 w-4" />Área Admin</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-lg">Contato</h4>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-400" />
                  contato@agencia.com
                </li>
                <li className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-blue-400" />
                  +55 (11) 9999-9999
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-blue-400" />
                  São Paulo, Brasil
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center">
            <p className="text-gray-300">&copy; 2025 Agência Digital. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AdminLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Folder, label: 'Projetos', path: '/admin/projects' },
    { icon: CheckSquare, label: 'Tarefas', path: '/admin/tasks' },
    { icon: Users, label: 'Equipe', path: '/admin/team' },
    { icon: Mail, label: 'Contatos', path: '/admin/contacts' },
    { icon: MessageSquare, label: 'Mensagens', path: '/admin/messages' },
    { icon: Settings, label: 'Configurações', path: '/admin/settings' }
  ];

  return (
    <div className="flex h-screen" data-testid="admin-layout">
      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static w-64 h-full bg-slate-900 text-white transition-transform z-50`}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-8">Admin Panel</h2>
          <nav className="space-y-2">
            {menuItems.map((item, idx) => (
              <a
                key={idx}
                href={item.path}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors"
                data-testid={`menu-item-${idx}`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </a>
            ))}
            <button
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors w-full text-left"
              data-testid="logout-button"
            >
              <LogOut className="h-5 w-5" />
              Sair
            </button>
          </nav>
        </div>
      </aside>
      <div className="flex-1 overflow-auto">
        <header className="bg-white border-b p-4 md:hidden">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} data-testid="sidebar-toggle">
            {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </header>
        <main className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/team" element={<Team />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Logout realizado');
    window.location.href = '/';
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Website />} />
          <Route path="/login" element={user ? <Navigate to="/admin" /> : <Login onLogin={handleLogin} />} />
          <Route
            path="/admin/*"
            element={user ? <AdminLayout user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;