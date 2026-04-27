-- Create resume table to store resume metadata
CREATE TABLE public.resume (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  file_url text NOT NULL,
  file_name text NOT NULL,
  uploaded_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.resume ENABLE ROW LEVEL SECURITY;

-- Anyone can view the resume
CREATE POLICY "Anyone can view resume"
ON public.resume
FOR SELECT
USING (true);

-- Only admins can insert/update/delete resume
CREATE POLICY "Admins can insert resume"
ON public.resume
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update resume"
ON public.resume
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete resume"
ON public.resume
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create storage bucket for resume
INSERT INTO storage.buckets (id, name, public) VALUES ('resume', 'resume', true);

-- Storage policies for resume bucket
CREATE POLICY "Resume is publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'resume');

CREATE POLICY "Admins can upload resume"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'resume' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update resume"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'resume' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete resume"
ON storage.objects
FOR DELETE
USING (bucket_id = 'resume' AND has_role(auth.uid(), 'admin'::app_role));