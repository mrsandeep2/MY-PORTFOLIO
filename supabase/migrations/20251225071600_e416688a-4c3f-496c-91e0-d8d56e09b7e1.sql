-- Create internships table
CREATE TABLE public.internships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  domain TEXT NOT NULL,
  company TEXT NOT NULL,
  time_period TEXT NOT NULL,
  description TEXT,
  certificate_url TEXT,
  color TEXT DEFAULT 'cyan',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view internships" 
ON public.internships 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert internships" 
ON public.internships 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update internships" 
ON public.internships 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete internships" 
ON public.internships 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_internships_updated_at
BEFORE UPDATE ON public.internships
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for internship certificates
INSERT INTO storage.buckets (id, name, public) VALUES ('internships', 'internships', true);

-- Storage policies
CREATE POLICY "Anyone can view internship certificates"
ON storage.objects FOR SELECT
USING (bucket_id = 'internships');

CREATE POLICY "Admins can upload internship certificates"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'internships' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update internship certificates"
ON storage.objects FOR UPDATE
USING (bucket_id = 'internships' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete internship certificates"
ON storage.objects FOR DELETE
USING (bucket_id = 'internships' AND has_role(auth.uid(), 'admin'::app_role));