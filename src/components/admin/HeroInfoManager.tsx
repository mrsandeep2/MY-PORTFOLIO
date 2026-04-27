import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';

interface HeroInfo {
  id: string;
  name: string;
  greeting: string;
  title: string;
  tagline: string;
  github_url: string | null;
  linkedin_url: string | null;
}

export default function HeroInfoManager({ toast }: { toast: any }) {
  const [heroInfo, setHeroInfo] = useState<HeroInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    greeting: '',
    title: '',
    tagline: '',
    github_url: '',
    linkedin_url: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data } = await supabase
      .from('hero_info' as any)
      .select('*')
      .limit(1)
      .maybeSingle();

    if (data) {
      const heroData = data as any;
      setHeroInfo(heroData as HeroInfo);
      setForm({
        name: heroData.name || '',
        greeting: heroData.greeting || '',
        title: heroData.title || '',
        tagline: heroData.tagline || '',
        github_url: heroData.github_url || '',
        linkedin_url: heroData.linkedin_url || '',
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (heroInfo) {
        const { error } = await supabase
          .from('hero_info' as any)
          .update(form as any)
          .eq('id', heroInfo.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('hero_info' as any)
          .insert([form] as any);
        if (error) throw error;
      }
      toast({ title: 'Success', description: 'Hero section updated successfully' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSaving(false);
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
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
        <h2 className="text-xl font-semibold mb-4">Hero Section Content</h2>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Greeting Text</Label>
            <Input
              placeholder="Hello, I'm"
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Your Name</Label>
            <Input
              placeholder="Sandeep Kumar"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Title (e.g., Data Scientist & Full Stack Developer)</Label>
            <Input
              placeholder="Data Scientist & Full Stack Developer"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Tagline / Description</Label>
            <Textarea
              placeholder="Transforming data into insights..."
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              rows={3}
            />
          </div>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
        <h2 className="text-xl font-semibold mb-4">Social Links</h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>GitHub URL</Label>
            <Input
              placeholder="https://github.com/username"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>LinkedIn URL</Label>
            <Input
              placeholder="https://linkedin.com/in/username"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
            />
          </div>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className="gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Hero Section
      </Button>
    </div>
  );
}
