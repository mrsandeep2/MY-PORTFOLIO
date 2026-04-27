import { useState, useEffect } from 'react';
import { Save, Loader2, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';

interface ContactInfo {
  id: string;
  email: string;
  phone: string | null;
  location: string | null;
  intro_text: string | null;
  description: string | null;
}

export default function ContactInfoManager({ toast }: { toast: any }) {
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    email: '',
    phone: '',
    location: '',
    intro_text: '',
    description: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data } = await supabase
      .from('contact_info')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (data) {
      setContactInfo(data as ContactInfo);
      setForm({
        email: data.email || '',
        phone: data.phone || '',
        location: data.location || '',
        intro_text: data.intro_text || '',
        description: data.description || '',
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (contactInfo) {
        const { error } = await supabase
          .from('contact_info')
          .update(form)
          .eq('id', contactInfo.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('contact_info')
          .insert([form]);
        if (error) throw error;
      }
      toast({ title: 'Success', description: 'Contact info updated successfully' });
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
        <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <Input
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="flex-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Phone className="w-5 h-5 text-primary" />
            </div>
            <Input
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="flex-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <Input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="flex-1"
            />
          </div>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl border border-border/50 space-y-4">
        <h2 className="text-xl font-semibold mb-4">Section Text</h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              Intro Text (appears below "Get In Touch" heading)
            </label>
            <Input
              placeholder="Have a project in mind? Let's work together!"
              value={form.intro_text}
              onChange={(e) => setForm({ ...form, intro_text: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              Description (appears in "Let's Talk" section)
            </label>
            <Textarea
              placeholder="I'm always open to discussing new projects..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Contact Info
        </Button>
      </div>

      {/* Preview */}
      <div className="glass-card p-6 rounded-xl border border-border/50">
        <h3 className="text-lg font-semibold mb-4 text-muted-foreground">Preview</h3>
        <div className="space-y-3">
          {form.email && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <Mail className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium">{form.email}</p>
              </div>
            </div>
          )}
          {form.phone && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <Phone className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-medium">{form.phone}</p>
              </div>
            </div>
          )}
          {form.location && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <MapPin className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="font-medium">{form.location}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
