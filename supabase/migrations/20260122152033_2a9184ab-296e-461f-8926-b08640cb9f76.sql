-- Enable realtime for about_me table
ALTER PUBLICATION supabase_realtime ADD TABLE public.about_me;

-- Enable realtime for about_stats table
ALTER PUBLICATION supabase_realtime ADD TABLE public.about_stats;

-- Enable realtime for contact_info table
ALTER PUBLICATION supabase_realtime ADD TABLE public.contact_info;