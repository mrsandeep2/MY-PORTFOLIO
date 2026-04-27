-- Enable full replica identity to capture complete row data during updates
ALTER TABLE public.certificates REPLICA IDENTITY FULL;