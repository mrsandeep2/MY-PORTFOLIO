-- Create hero_info table for hero section content
CREATE TABLE public.hero_info (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Sandeep Kumar',
  greeting TEXT NOT NULL DEFAULT 'Hello, I''m',
  title TEXT NOT NULL DEFAULT 'Data Scientist & Full Stack Developer',
  tagline TEXT NOT NULL DEFAULT 'Transforming data into insights & building intelligent web applications with AI/ML',
  github_url TEXT DEFAULT 'https://github.com/mrsandeep2',
  linkedin_url TEXT DEFAULT 'https://linkedin.com/in/sandeepk-cse',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hero_info ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view hero_info" ON public.hero_info
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert hero_info" ON public.hero_info
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update hero_info" ON public.hero_info
  FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete hero_info" ON public.hero_info
  FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_hero_info_updated_at
  BEFORE UPDATE ON public.hero_info
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default data
INSERT INTO public.hero_info (name, greeting, title, tagline, github_url, linkedin_url)
VALUES (
  'Sandeep Kumar',
  'Hello, I''m',
  'Data Scientist & Full Stack Developer',
  'Transforming data into insights & building intelligent web applications with AI/ML',
  'https://github.com/mrsandeep2',
  'https://linkedin.com/in/sandeepk-cse'
);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.hero_info;