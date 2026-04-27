-- Create about_me table for dynamic about section content
CREATE TABLE public.about_me (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Data Scientist',
  subtitle TEXT NOT NULL DEFAULT 'Full-Stack Developer',
  degree TEXT NOT NULL DEFAULT 'B.Tech in Computer Science',
  description TEXT NOT NULL,
  achievements TEXT,
  certifications TEXT,
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create contact_info table for dynamic contact details
CREATE TABLE public.contact_info (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  intro_text TEXT DEFAULT 'Have a project in mind? Let''s work together to bring it to life!',
  description TEXT DEFAULT 'I''m always open to discussing new projects, creative ideas, or opportunities to be part of your vision.',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create stats table for about section stats
CREATE TABLE public.about_stats (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  icon TEXT NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.about_me ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies for about_me
CREATE POLICY "Anyone can view about_me" ON public.about_me FOR SELECT USING (true);
CREATE POLICY "Admins can insert about_me" ON public.about_me FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update about_me" ON public.about_me FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete about_me" ON public.about_me FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for contact_info
CREATE POLICY "Anyone can view contact_info" ON public.contact_info FOR SELECT USING (true);
CREATE POLICY "Admins can insert contact_info" ON public.contact_info FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update contact_info" ON public.contact_info FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete contact_info" ON public.contact_info FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for about_stats
CREATE POLICY "Anyone can view about_stats" ON public.about_stats FOR SELECT USING (true);
CREATE POLICY "Admins can insert about_stats" ON public.about_stats FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update about_stats" ON public.about_stats FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete about_stats" ON public.about_stats FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Add triggers for updated_at
CREATE TRIGGER update_about_me_updated_at BEFORE UPDATE ON public.about_me FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_contact_info_updated_at BEFORE UPDATE ON public.contact_info FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_about_stats_updated_at BEFORE UPDATE ON public.about_stats FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default data for about_me
INSERT INTO public.about_me (description, achievements, certifications, experience) VALUES (
  'I am a passionate Data Scientist and Full-Stack Developer currently pursuing a B.Tech in Computer Science. I specialize in Machine Learning, Artificial Intelligence, and building intelligent web applications using modern technologies.',
  'I am a Smart India Hackathon Grand Finalist (Software Edition). I have also completed a hands-on training program associated with ISRO, gaining exposure to real-world problem solving in space and research domains. In addition, I earned recognition in a college-level internal hackathon for building innovative solutions under strict time constraints.',
  'I am certified by leading institutions including IIT Bombay (Java & C), Oracle, TCS, Google, and Microsoft, with 30+ professional certifications.',
  'With internship experience at YBI Foundation and Codec Technologies, I enjoy turning complex data and ideas into practical, user-focused solutions.'
);

-- Insert default data for contact_info
INSERT INTO public.contact_info (email, phone, location) VALUES (
  'sandeepkalwar186@gmail.com',
  '+91 7070422574',
  'Moradabad, India'
);

-- Insert default stats
INSERT INTO public.about_stats (icon, value, label, sort_order) VALUES
  ('Code2', '3rd', 'Year B.Tech CSE', 1),
  ('Award', '30+', 'Premium Certificates', 2),
  ('Trophy', 'SIH', 'Grand Finalist', 3),
  ('Rocket', '15+', 'Technologies', 4);