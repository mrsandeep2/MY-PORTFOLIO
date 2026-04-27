import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Award, Code, FolderOpen, Plus, Trash2, Edit, Save, X, Upload, FileText, Camera, Mail, Briefcase, Menu, Settings, Eye, GripVertical, ArrowLeftRight, Check, User, Phone, Home } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import MagneticButton from '@/components/MagneticButton';
import Navigation from '@/components/Navigation';
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader';
import AboutMeManager from '@/components/admin/AboutMeManager';
import ContactInfoManager from '@/components/admin/ContactInfoManager';
import HeroInfoManager from '@/components/admin/HeroInfoManager';

type Tab = 'certificates' | 'skills' | 'projects' | 'resume' | 'photo' | 'messages' | 'internships' | 'about' | 'contact' | 'hero';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string | null;
  color: string | null;
  pdf_url: string | null;
  icon: string | null;
}

interface Skill {
  id: string;
  category: string;
  name: string;
  level: number;
  icon: string | null;
}

interface Project {
  id: string;
  title: string;
  description: string;
  image: string | null;
  tags: string[] | null;
  demo_url: string | null;
  github_url: string | null;
  color: string | null;
}

interface Resume {
  id: string;
  file_url: string;
  file_name: string;
  uploaded_at: string;
}

interface Internship {
  id: string;
  domain: string;
  company: string;
  time_period: string;
  description: string | null;
  certificate_url: string | null;
  color: string | null;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('photo');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate('/admin/login');
    }
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [certRes, skillRes, projRes, internRes] = await Promise.all([
      supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
      supabase.from('skills').select('*').order('category', { ascending: true }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('internships').select('*').order('created_at', { ascending: false }),
    ]);

    if (certRes.data) setCertificates(certRes.data);
    if (skillRes.data) setSkills(skillRes.data);
    if (projRes.data) setProjects(projRes.data);
    if (internRes.data) setInternships(internRes.data);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleFileUpload = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('certificates')
      .upload(fileName, file);

    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      return null;
    }

    const { data } = supabase.storage.from('certificates').getPublicUrl(fileName);
    return data.publicUrl;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Use the same Navigation as home page */}
      <Navigation />

      {/* Admin Bar below navigation */}
      <div className="fixed top-20 left-0 right-0 z-40 glass-card border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <Settings className="w-4 h-4" />
              Admin Dashboard
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-36 pb-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[
            { id: 'photo' as Tab, label: 'Profile Photo', icon: Camera },
            { id: 'hero' as Tab, label: 'Hero Section', icon: Home },
            { id: 'about' as Tab, label: 'About Me', icon: User },
            { id: 'contact' as Tab, label: 'Contact Info', icon: Phone },
            { id: 'messages' as Tab, label: 'Messages', icon: Mail },
            { id: 'certificates' as Tab, label: 'Certificates', icon: Award },
            { id: 'skills' as Tab, label: 'Skills', icon: Code },
            { id: 'projects' as Tab, label: 'Projects', icon: FolderOpen },
            { id: 'internships' as Tab, label: 'Internships', icon: Briefcase },
            { id: 'resume' as Tab, label: 'Resume', icon: FileText },
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeTab === id ? 'default' : 'outline'}
              onClick={() => { setActiveTab(id); setIsAdding(false); setEditingId(null); }}
              className="gap-2"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'photo' && (
            <ProfilePhotoManager toast={toast} />
          )}
          {activeTab === 'hero' && (
            <HeroInfoManager toast={toast} />
          )}
          {activeTab === 'about' && (
            <AboutMeManager toast={toast} />
          )}
          {activeTab === 'contact' && (
            <ContactInfoManager toast={toast} />
          )}
          {activeTab === 'messages' && (
            <MessagesManager toast={toast} />
          )}
          {activeTab === 'certificates' && (
            <CertificatesManager
              certificates={certificates}
              setCertificates={setCertificates}
              editingId={editingId}
              setEditingId={setEditingId}
              isAdding={isAdding}
              setIsAdding={setIsAdding}
              onUpload={handleFileUpload}
              toast={toast}
            />
          )}
          {activeTab === 'skills' && (
            <SkillsManager
              skills={skills}
              setSkills={setSkills}
              editingId={editingId}
              setEditingId={setEditingId}
              isAdding={isAdding}
              setIsAdding={setIsAdding}
              toast={toast}
            />
          )}
          {activeTab === 'projects' && (
            <ProjectsManager
              projects={projects}
              setProjects={setProjects}
              editingId={editingId}
              setEditingId={setEditingId}
              isAdding={isAdding}
              setIsAdding={setIsAdding}
              toast={toast}
            />
          )}
          {activeTab === 'resume' && (
            <ResumeManager toast={toast} />
          )}
          {activeTab === 'internships' && (
            <InternshipsManager
              internships={internships}
              setInternships={setInternships}
              editingId={editingId}
              setEditingId={setEditingId}
              isAdding={isAdding}
              setIsAdding={setIsAdding}
              toast={toast}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}

// Sortable Certificate Item Component
function SortableCertificateItem({ 
  cert, 
  position, 
  onEdit, 
  onDelete, 
  isSwapMode, 
  isSelected, 
  onSelect 
}: { 
  cert: Certificate; 
  position: number; 
  onEdit: () => void; 
  onDelete: () => void; 
  isSwapMode: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cert.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`glass-card p-4 rounded-xl border flex justify-between items-center transition-all ${
        isSelected 
          ? 'border-primary bg-primary/10 ring-2 ring-primary' 
          : 'border-border/50'
      } ${isSwapMode ? 'cursor-pointer hover:border-primary/50' : ''}`}
      onClick={isSwapMode ? onSelect : undefined}
    >
      <div className="flex items-center gap-3">
        {!isSwapMode && (
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded touch-none"
          >
            <GripVertical className="w-5 h-5 text-muted-foreground" />
          </button>
        )}
        {isSwapMode && (
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
          }`}>
            {isSelected ? <Check className="w-4 h-4" /> : position}
          </div>
        )}
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-primary min-w-[2rem]">#{position}</span>
          <div>
            <h3 className="font-semibold">{cert.title}</h3>
            <p className="text-sm text-muted-foreground">{cert.issuer} • {cert.date}</p>
          </div>
        </div>
      </div>
      {!isSwapMode && (
        <div className="flex gap-2">
          <Button size="icon" variant="outline" onClick={onEdit}>
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="destructive" onClick={onDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

// Certificates Manager Component
function CertificatesManager({ certificates, setCertificates, editingId, setEditingId, isAdding, setIsAdding, onUpload, toast }: any) {
  const [form, setForm] = useState({ title: '', issuer: '', icon: '', description: '', color: 'cyan', pdf_url: '' });
  const [uploading, setUploading] = useState(false);
  const [isSwapMode, setIsSwapMode] = useState(false);
  const [selectedForSwap, setSelectedForSwap] = useState<string[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const resetForm = () => setForm({ title: '', issuer: '', icon: '', description: '', color: 'cyan', pdf_url: '' });

  const handleSwapSelect = (certId: string) => {
    if (selectedForSwap.includes(certId)) {
      setSelectedForSwap(selectedForSwap.filter(id => id !== certId));
    } else if (selectedForSwap.length < 2) {
      const newSelected = [...selectedForSwap, certId];
      setSelectedForSwap(newSelected);
      
      // If two are selected, perform the swap
      if (newSelected.length === 2) {
        performSwap(newSelected[0], newSelected[1]);
      }
    }
  };

  const performSwap = async (id1: string, id2: string) => {
    const index1 = certificates.findIndex((c: Certificate) => c.id === id1);
    const index2 = certificates.findIndex((c: Certificate) => c.id === id2);
    
    if (index1 === -1 || index2 === -1) return;

    // Swap in local state
    const newCertificates = [...certificates];
    [newCertificates[index1], newCertificates[index2]] = [newCertificates[index2], newCertificates[index1]];
    setCertificates(newCertificates);

    // Update sort_order in database
    const updates = newCertificates.map((cert: Certificate, index: number) => ({
      id: cert.id,
      sort_order: index + 1,
    }));

    for (const update of updates) {
      await supabase.from('certificates').update({ sort_order: update.sort_order }).eq('id', update.id);
    }

    toast({ title: 'Swapped', description: `Positions ${index1 + 1} and ${index2 + 1} swapped successfully` });
    setSelectedForSwap([]);
    setIsSwapMode(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = certificates.findIndex((c: Certificate) => c.id === active.id);
      const newIndex = certificates.findIndex((c: Certificate) => c.id === over.id);

      const newOrder = arrayMove(certificates, oldIndex, newIndex);
      setCertificates(newOrder);

      // Update sort_order in database
      const updates = newOrder.map((cert: Certificate, index: number) => ({
        id: cert.id,
        sort_order: index + 1,
      }));

      for (const update of updates) {
        await supabase.from('certificates').update({ sort_order: update.sort_order }).eq('id', update.id);
      }

      toast({ title: 'Reordered', description: 'Certificate order updated' });
    }
  };

  const handleAdd = async () => {
    const { error } = await supabase.from('certificates').insert([form as any]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Certificate added successfully' });
      const { data } = await supabase.from('certificates').select('*').order('sort_order', { ascending: true });
      if (data) setCertificates(data);
      resetForm();
      setIsAdding(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase.from('certificates').update(form).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Certificate updated successfully' });
      const { data } = await supabase.from('certificates').select('*').order('sort_order', { ascending: true });
      if (data) setCertificates(data);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('certificates').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Certificate deleted' });
      setCertificates(certificates.filter((c: Certificate) => c.id !== id));
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await onUpload(file);
    if (url) setForm({ ...form, pdf_url: url });
    setUploading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-semibold">Certificates ({certificates.length})</h2>
          <p className="text-sm text-muted-foreground">
            {isSwapMode 
              ? `Select 2 certificates to swap (${selectedForSwap.length}/2 selected)` 
              : 'Drag to reorder or use swap mode'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={isSwapMode ? 'default' : 'outline'} 
            onClick={() => { 
              setIsSwapMode(!isSwapMode); 
              setSelectedForSwap([]); 
            }} 
            className="gap-2"
          >
            <ArrowLeftRight className="w-4 h-4" /> 
            {isSwapMode ? 'Cancel Swap' : 'Swap Mode'}
          </Button>
          <Button onClick={() => { setIsAdding(true); resetForm(); }} className="gap-2" disabled={isSwapMode}>
            <Plus className="w-4 h-4" /> Add Certificate
          </Button>
        </div>
      </div>

      {isSwapMode && selectedForSwap.length > 0 && (
        <div className="glass-card p-3 rounded-lg border border-primary/50 bg-primary/5 flex items-center justify-between">
          <span className="text-sm">
            Selected: {selectedForSwap.map((id, i) => {
              const cert = certificates.find((c: Certificate) => c.id === id);
              const pos = certificates.findIndex((c: Certificate) => c.id === id) + 1;
              return `#${pos} ${cert?.title}`;
            }).join(' ↔ ')}
          </span>
          <Button size="sm" variant="ghost" onClick={() => setSelectedForSwap([])}>
            Clear
          </Button>
        </div>
      )}

      {(isAdding || editingId) && (
        <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input placeholder="Issuer" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
          <Input placeholder="Icon Emoji Link (e.g., https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/react.svg)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full p-2 rounded-md bg-background border border-border"
          >
            <option value="cyan">Cyan</option>
            <option value="purple">Purple</option>
            <option value="pink">Pink</option>
          </select>
          <div className="flex items-center gap-4">
            <Input type="file" accept=".pdf" onChange={handleFileChange} disabled={uploading} />
            {form.pdf_url && <span className="text-xs text-green-500">PDF uploaded</span>}
          </div>
          <div className="flex gap-2">
            <Button onClick={isAdding ? handleAdd : () => handleUpdate(editingId!)} disabled={uploading} className="gap-2">
              <Save className="w-4 h-4" /> {isAdding ? 'Add' : 'Save'}
            </Button>
            <Button variant="outline" onClick={() => { setIsAdding(false); setEditingId(null); }} className="gap-2">
              <X className="w-4 h-4" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={certificates.map((c: Certificate) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="grid gap-4">
            {certificates.map((cert: Certificate, index: number) => (
              <SortableCertificateItem
                key={cert.id}
                cert={cert}
                position={index + 1}
                isSwapMode={isSwapMode}
                isSelected={selectedForSwap.includes(cert.id)}
                onSelect={() => handleSwapSelect(cert.id)}
                onEdit={() => {
                  setEditingId(cert.id);
                  setForm({
                    title: cert.title,
                    issuer: cert.issuer,
                    icon: cert.icon || '',
                    description: cert.description || '',
                    color: cert.color || 'cyan',
                    pdf_url: cert.pdf_url || '',
                  });
                }}
                onDelete={() => handleDelete(cert.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

// Skills Manager Component
function SkillsManager({ skills, setSkills, editingId, setEditingId, isAdding, setIsAdding, toast }: any) {
  const [form, setForm] = useState({ category: '', name: '', level: 80, icon: '' });

  const resetForm = () => setForm({ category: '', name: '', level: 80, icon: '' });

  const handleAdd = async () => {
    const { error } = await supabase.from('skills').insert([form]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Skill added successfully' });
      const { data } = await supabase.from('skills').select('*').order('category', { ascending: true });
      if (data) setSkills(data);
      resetForm();
      setIsAdding(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase.from('skills').update(form).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Skill updated successfully' });
      const { data } = await supabase.from('skills').select('*').order('category', { ascending: true });
      if (data) setSkills(data);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Skill deleted' });
      setSkills(skills.filter((s: Skill) => s.id !== id));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Skills ({skills.length})</h2>
        <Button onClick={() => { setIsAdding(true); resetForm(); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add Skill
        </Button>
      </div>

      {(isAdding || editingId) && (
        <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
          <Input placeholder="Category (e.g., Data Science & AI)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Input placeholder="Skill Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="flex items-center gap-4">
            <Input type="number" placeholder="Level (0-100)" value={form.level} onChange={(e) => setForm({ ...form, level: parseInt(e.target.value) || 0 })} min={0} max={100} />
            <span className="text-sm text-muted-foreground">{form.level}%</span>
          </div>
          <Input placeholder="Icon (emoji, e.g., 🐍)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <div className="flex gap-2">
            <Button onClick={isAdding ? handleAdd : () => handleUpdate(editingId!)} className="gap-2">
              <Save className="w-4 h-4" /> {isAdding ? 'Add' : 'Save'}
            </Button>
            <Button variant="outline" onClick={() => { setIsAdding(false); setEditingId(null); }} className="gap-2">
              <X className="w-4 h-4" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {skills.map((skill: Skill) => (
          <div key={skill.id} className="glass-card p-4 rounded-xl border border-border/50 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{skill.icon}</span>
              <div>
                <h3 className="font-semibold">{skill.name}</h3>
                <p className="text-sm text-muted-foreground">{skill.category} • {skill.level}%</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" onClick={() => { setEditingId(skill.id); setForm({ category: skill.category, name: skill.name, level: skill.level, icon: skill.icon || '' }); }}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="destructive" onClick={() => handleDelete(skill.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Projects Manager Component
function ProjectsManager({ projects, setProjects, editingId, setEditingId, isAdding, setIsAdding, toast }: any) {
  const [form, setForm] = useState({ title: '', description: '', image: '', tags: '', demo_url: '', github_url: '', color: 'cyan' });

  const resetForm = () => setForm({ title: '', description: '', image: '', tags: '', demo_url: '', github_url: '', color: 'cyan' });

  const handleAdd = async () => {
    const { error } = await supabase.from('projects').insert([{ ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) }]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Project added successfully' });
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (data) setProjects(data);
      resetForm();
      setIsAdding(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase.from('projects').update({ ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) }).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Project updated successfully' });
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (data) setProjects(data);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Project deleted' });
      setProjects(projects.filter((p: Project) => p.id !== id));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Projects ({projects.length})</h2>
        <Button onClick={() => { setIsAdding(true); resetForm(); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add Project
        </Button>
      </div>

      {(isAdding || editingId) && (
        <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <Input placeholder="Demo URL" value={form.demo_url} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} />
          <Input placeholder="GitHub URL" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
          <select
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full p-2 rounded-md bg-background border border-border"
          >
            <option value="cyan">Cyan</option>
            <option value="purple">Purple</option>
            <option value="pink">Pink</option>
          </select>
          <div className="flex gap-2">
            <Button onClick={isAdding ? handleAdd : () => handleUpdate(editingId!)} className="gap-2">
              <Save className="w-4 h-4" /> {isAdding ? 'Add' : 'Save'}
            </Button>
            <Button variant="outline" onClick={() => { setIsAdding(false); setEditingId(null); }} className="gap-2">
              <X className="w-4 h-4" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {projects.map((project: Project) => (
          <div key={project.id} className="glass-card p-4 rounded-xl border border-border/50 flex justify-between items-center">
            <div>
              <h3 className="font-semibold">{project.title}</h3>
              <p className="text-sm text-muted-foreground">{project.tags?.join(', ')}</p>
            </div>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" onClick={() => { setEditingId(project.id); setForm({ title: project.title, description: project.description, image: project.image || '', tags: project.tags?.join(', ') || '', demo_url: project.demo_url || '', github_url: project.github_url || '', color: project.color || 'cyan' }); }}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="destructive" onClick={() => handleDelete(project.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Resume Manager Component
function ResumeManager({ toast }: { toast: any }) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    const { data } = await supabase
      .from('resume')
      .select('*')
      .order('uploaded_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    setResume(data as Resume | null);
    setLoading(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast({ title: 'Error', description: 'Please upload a PDF file', variant: 'destructive' });
      return;
    }

    setUploading(true);

    try {
      // Delete old file if exists
      if (resume) {
        const oldFileName = resume.file_url.split('/').pop();
        if (oldFileName) {
          await supabase.storage.from('resume').remove([oldFileName]);
        }
        await supabase.from('resume').delete().eq('id', resume.id);
      }

      // Upload new file
      const fileName = `resume_${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('resume')
        .upload(fileName, file);

      if (uploadError) {
        toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
        setUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage.from('resume').getPublicUrl(fileName);

      // Insert new record
      const { error: insertError } = await supabase.from('resume').insert([{
        file_url: urlData.publicUrl,
        file_name: file.name,
      }]);

      if (insertError) {
        toast({ title: 'Error', description: insertError.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Resume uploaded successfully' });
        fetchResume();
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to upload resume', variant: 'destructive' });
    }

    setUploading(false);
  };

  const handleDelete = async () => {
    if (!resume) return;

    try {
      const fileName = resume.file_url.split('/').pop();
      if (fileName) {
        await supabase.storage.from('resume').remove([fileName]);
      }
      await supabase.from('resume').delete().eq('id', resume.id);
      toast({ title: 'Success', description: 'Resume deleted' });
      setResume(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete resume', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Resume Management</h2>
      
      {resume ? (
        <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{resume.file_name}</h3>
              <p className="text-sm text-muted-foreground">
                Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(resume.file_url, '_blank')}
                className="gap-2"
              >
                <FileText className="w-4 h-4" />
                View
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                className="gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </div>
          </div>

          <div className="border-t border-border/50 pt-4">
            <label className="text-sm text-muted-foreground mb-2 block">Replace Resume</label>
            <Input
              type="file"
              accept=".pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="cursor-pointer"
            />
          </div>
        </div>
      ) : (
        <div className="glass-card p-8 rounded-xl border border-border/50 border-dashed">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Upload Your Resume</h3>
              <p className="text-sm text-muted-foreground mb-4">PDF format only</p>
              <Input
                type="file"
                accept=".pdf"
                onChange={handleUpload}
                disabled={uploading}
                className="max-w-xs mx-auto cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {uploading && (
        <div className="text-center text-sm text-muted-foreground">
          <div className="animate-spin inline-block w-4 h-4 border-2 border-primary border-t-transparent rounded-full mr-2"></div>
          Uploading...
        </div>
      )}
    </div>
  );
}

// Profile Photo Manager Component
function ProfilePhotoManager({ toast }: any) {
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPhoto();
  }, []);

  const fetchPhoto = async () => {
    const { data, error } = await supabase
      .from('profile_photo')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setCurrentPhoto(data.photo_url);
    }
    setLoading(false);
  };

  const handleUpload = async (file: File, cropData: { x: number; y: number; scale: number }) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `profile-${Date.now()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(fileName);

      const photoUrl = urlData.publicUrl;

      // Check if record exists
      const { data: existing } = await supabase
        .from('profile_photo')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from('profile_photo')
          .update({ photo_url: photoUrl })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from('profile_photo')
          .insert({ photo_url: photoUrl });

        if (error) throw error;
      }

      setCurrentPhoto(photoUrl);
      toast({ title: 'Success', description: 'Profile photo updated successfully!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('profile_photo')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

      if (error) throw error;
      
      setCurrentPhoto(null);
      toast({ title: 'Success', description: 'Profile photo deleted' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Profile Photo</h2>
        {currentPhoto && (
          <Button variant="destructive" size="sm" onClick={handleDelete} className="gap-2">
            <Trash2 className="w-4 h-4" /> Remove Photo
          </Button>
        )}
      </div>

      <div className="glass-card p-6 rounded-xl border border-border/50">
        <ProfilePhotoUploader
          currentPhoto={currentPhoto}
          onUpload={handleUpload}
          uploading={uploading}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        Upload a photo to display in the hero section. Use the circular preview to position your photo perfectly.
        Changes will appear in real-time on the homepage.
      </p>
    </div>
  );
}

// Messages Manager Component
function MessagesManager({ toast }: { toast: any }) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMessages(data);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Message deleted' });
      setMessages(messages.filter(m => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Contact Messages ({messages.length})</h2>
      </div>

      {messages.length === 0 ? (
        <div className="glass-card p-8 rounded-xl border border-border/50 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold mb-1">No Messages Yet</h3>
          <p className="text-sm text-muted-foreground">When someone sends you a message, it will appear here.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Messages List */}
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedMessage?.id === msg.id 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border/50 hover:border-primary/50'
                }`}
                onClick={() => setSelectedMessage(msg)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{msg.name}</h3>
                    </div>
                    <p className="text-sm text-primary truncate">{msg.subject}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(msg.created_at).toLocaleDateString()} at {new Date(msg.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={(e) => { e.stopPropagation(); setSelectedMessage(msg); }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Message Detail */}
          {selectedMessage && (
            <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4 lg:sticky lg:top-24">
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-semibold">{selectedMessage.subject}</h3>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setSelectedMessage(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">From:</span> {selectedMessage.name}</p>
                <p><span className="text-muted-foreground">Email:</span> <a href={`mailto:${selectedMessage.email}`} className="text-primary hover:underline">{selectedMessage.email}</a></p>
                <p><span className="text-muted-foreground">Date:</span> {new Date(selectedMessage.created_at).toLocaleString()}</p>
              </div>
              
              <div className="border-t border-border/50 pt-4">
                <p className="text-muted-foreground text-sm mb-2">Message:</p>
                <p className="whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => window.open(`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`, '_blank')}
                >
                  <Mail className="w-4 h-4" /> Reply
                </Button>
                <Button
                  variant="destructive"
                  className="gap-2"
                  onClick={() => handleDelete(selectedMessage.id)}
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Internships Manager Component
function InternshipsManager({ internships, setInternships, editingId, setEditingId, isAdding, setIsAdding, toast }: any) {
  const [form, setForm] = useState({ domain: '', company: '', time_period: '', description: '', certificate_url: '', color: 'cyan' });
  const [uploading, setUploading] = useState(false);

  const resetForm = () => setForm({ domain: '', company: '', time_period: '', description: '', certificate_url: '', color: 'cyan' });

  const handleFileUpload = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('internships')
      .upload(fileName, file);

    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      return null;
    }

    const { data } = supabase.storage.from('internships').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleAdd = async () => {
    const { error } = await supabase.from('internships').insert([form]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Internship added successfully' });
      const { data } = await supabase.from('internships').select('*').order('created_at', { ascending: false });
      if (data) setInternships(data);
      resetForm();
      setIsAdding(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase.from('internships').update(form).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Internship updated successfully' });
      const { data } = await supabase.from('internships').select('*').order('created_at', { ascending: false });
      if (data) setInternships(data);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('internships').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Internship deleted' });
      setInternships(internships.filter((i: Internship) => i.id !== id));
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await handleFileUpload(file);
    if (url) setForm({ ...form, certificate_url: url });
    setUploading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Internships ({internships.length})</h2>
        <Button onClick={() => { setIsAdding(true); resetForm(); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add Internship
        </Button>
      </div>

      {(isAdding || editingId) && (
        <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
          <Input placeholder="Domain (e.g., Web Development)" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
          <Input placeholder="Company Name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <Input placeholder="Time Period (e.g., Jan 2024 - Mar 2024)" value={form.time_period} onChange={(e) => setForm({ ...form, time_period: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full p-2 rounded-md bg-background border border-border"
          >
            <option value="cyan">Cyan</option>
            <option value="purple">Purple</option>
            <option value="pink">Pink</option>
          </select>
          <div className="flex items-center gap-4">
            <Input type="file" accept=".pdf" onChange={handleFileChange} disabled={uploading} />
            {form.certificate_url && <span className="text-xs text-green-500">Certificate uploaded</span>}
          </div>
          <div className="flex gap-2">
            <Button onClick={isAdding ? handleAdd : () => handleUpdate(editingId!)} disabled={uploading} className="gap-2">
              <Save className="w-4 h-4" /> {isAdding ? 'Add' : 'Save'}
            </Button>
            <Button variant="outline" onClick={() => { setIsAdding(false); setEditingId(null); }} className="gap-2">
              <X className="w-4 h-4" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {internships.map((internship: Internship) => (
          <div key={internship.id} className="glass-card p-4 rounded-xl border border-border/50 flex justify-between items-center">
            <div>
              <h3 className="font-semibold">{internship.domain}</h3>
              <p className="text-sm text-muted-foreground">{internship.company} • {internship.time_period}</p>
            </div>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" onClick={() => { setEditingId(internship.id); setForm({ domain: internship.domain, company: internship.company, time_period: internship.time_period, description: internship.description || '', certificate_url: internship.certificate_url || '', color: internship.color || 'cyan' }); }}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="destructive" onClick={() => handleDelete(internship.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
