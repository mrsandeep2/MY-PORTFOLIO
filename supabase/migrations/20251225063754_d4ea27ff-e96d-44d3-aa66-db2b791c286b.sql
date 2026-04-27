-- Create profile_photo table to store admin's photo
CREATE TABLE public.profile_photo (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  photo_url text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profile_photo ENABLE ROW LEVEL SECURITY;

-- Anyone can view the profile photo
CREATE POLICY "Anyone can view profile photo"
ON public.profile_photo
FOR SELECT
USING (true);

-- Only admins can insert/update/delete
CREATE POLICY "Admins can insert profile photo"
ON public.profile_photo
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update profile photo"
ON public.profile_photo
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete profile photo"
ON public.profile_photo
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_profile_photo_updated_at
BEFORE UPDATE ON public.profile_photo
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.profile_photo;

-- Create storage bucket for profile photos
INSERT INTO storage.buckets (id, name, public) VALUES ('profile-photos', 'profile-photos', true);

-- Storage policies for profile photos
CREATE POLICY "Anyone can view profile photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-photos');

CREATE POLICY "Admins can upload profile photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'profile-photos' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update profile photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'profile-photos' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete profile photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'profile-photos' AND has_role(auth.uid(), 'admin'::app_role));