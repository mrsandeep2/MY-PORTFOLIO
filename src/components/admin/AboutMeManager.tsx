import { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2, Edit, X, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';

interface AboutMe {
  id: string;
  title: string;
  subtitle: string;
  degree: string;
  description: string;
  achievements: string | null;
  certifications: string | null;
  experience: string | null;
}

interface AboutStat {
  id: string;
  icon: string;
  value: string;
  label: string;
  sort_order: number;
}

export default function AboutMeManager({ toast }: { toast: any }) {
  const [aboutMe, setAboutMe] = useState<AboutMe | null>(null);
  const [stats, setStats] = useState<AboutStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingStat, setEditingStat] = useState<string | null>(null);
  const [isAddingStat, setIsAddingStat] = useState(false);
  const [statForm, setStatForm] = useState({ icon: '', value: '', label: '' });

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    degree: '',
    description: '',
  });

  const getSingleParagraph = (data: AboutMe) => {
    const chunks = [data.description, data.achievements, data.certifications, data.experience]
      .filter(Boolean)
      .map((text) => (text || '').trim())
      .filter((text) => text.length > 0);

    return chunks.join(' ');
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [aboutRes, statsRes] = await Promise.all([
      supabase.from('about_me').select('*').limit(1).maybeSingle(),
      supabase.from('about_stats').select('*').order('sort_order', { ascending: true }),
    ]);

    if (aboutRes.data) {
      setAboutMe(aboutRes.data as AboutMe);
      setForm({
        title: aboutRes.data.title || '',
        subtitle: aboutRes.data.subtitle || '',
        degree: aboutRes.data.degree || '',
        description: getSingleParagraph(aboutRes.data as AboutMe),
      });
    }
    if (statsRes.data) setStats(statsRes.data as AboutStat[]);
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      degree: form.degree,
      description: form.description,
      achievements: null,
      certifications: null,
      experience: null,
    };
    try {
      if (aboutMe) {
        const { error } = await supabase
          .from('about_me')
          .update(payload)
          .eq('id', aboutMe.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('about_me')
          .insert([payload]);
        if (error) throw error;
      }
      toast({ title: 'Success', description: 'About Me updated successfully' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddStat = async () => {
    const maxOrder = stats.length > 0 ? Math.max(...stats.map(s => s.sort_order)) : 0;
    const { error } = await supabase.from('about_stats').insert([{
      ...statForm,
      sort_order: maxOrder + 1
    }]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Stat added' });
      fetchData();
      setStatForm({ icon: '', value: '', label: '' });
      setIsAddingStat(false);
    }
  };

  const handleUpdateStat = async (id: string) => {
    const { error } = await supabase.from('about_stats').update(statForm).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Stat updated' });
      fetchData();
      setEditingStat(null);
    }
  };

  const handleDeleteStat = async (id: string) => {
    const { error } = await supabase.from('about_stats').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Stat deleted' });
      setStats(stats.filter(s => s.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* About Me Content */}
      <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
        <div>
          <h2 className="text-xl font-semibold mb-2">About Me Content</h2>
          <p className="text-sm text-muted-foreground">
            💡 <strong>Tip:</strong> Use <code className="bg-muted px-1 py-0.5 rounded text-primary">**keyword**</code> to highlight text. Example: <code className="bg-muted px-1 py-0.5 rounded">I am a **Data Scientist**</code>
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          <Input
            placeholder="Title (e.g., Data Scientist)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Input
            placeholder="Subtitle (e.g., Full-Stack Developer)"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
          <Input
            placeholder="Degree (e.g., B.Tech in Computer Science)"
            value={form.degree}
            onChange={(e) => setForm({ ...form, degree: e.target.value })}
          />
        </div>

        <Textarea
          placeholder="Single paragraph (combine your description, achievements, certifications, and experience)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={6}
        />

        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save About Me
        </Button>
      </div>

      {/* Stats Section */}
      <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Stats ({stats.length})</h2>
          <Button onClick={() => { setIsAddingStat(true); setStatForm({ icon: '', value: '', label: '' }); }} className="gap-2">
            <Plus className="w-4 h-4" /> Add Stat
          </Button>
        </div>

        {(isAddingStat || editingStat) && (
          <div className="glass-card p-4 rounded-lg border border-primary/30 space-y-3">
            <Input
              placeholder="Icon Name (Code2, Award, Trophy, Rocket)"
              value={statForm.icon}
              onChange={(e) => setStatForm({ ...statForm, icon: e.target.value })}
            />
            <Input
              placeholder="Value (e.g., 30+, SIH)"
              value={statForm.value}
              onChange={(e) => setStatForm({ ...statForm, value: e.target.value })}
            />
            <Input
              placeholder="Label (e.g., Premium Certificates)"
              value={statForm.label}
              onChange={(e) => setStatForm({ ...statForm, label: e.target.value })}
            />
            <div className="flex gap-2">
              <Button onClick={isAddingStat ? handleAddStat : () => handleUpdateStat(editingStat!)} className="gap-2">
                <Save className="w-4 h-4" /> {isAddingStat ? 'Add' : 'Save'}
              </Button>
              <Button variant="outline" onClick={() => { setIsAddingStat(false); setEditingStat(null); }} className="gap-2">
                <X className="w-4 h-4" /> Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-3">
          {stats.map((stat) => (
            <div key={stat.id} className="glass-card p-4 rounded-lg flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-lg font-mono bg-muted px-2 py-1 rounded">{stat.icon}</span>
                <div>
                  <span className="font-bold text-primary">{stat.value}</span>
                  <span className="text-muted-foreground ml-2">{stat.label}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => {
                    setEditingStat(stat.id);
                    setStatForm({ icon: stat.icon, value: stat.value, label: stat.label });
                  }}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="destructive" onClick={() => handleDeleteStat(stat.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
