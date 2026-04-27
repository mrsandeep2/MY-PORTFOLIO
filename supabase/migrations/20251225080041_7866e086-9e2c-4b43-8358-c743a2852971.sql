-- Add icon column to certificates table
ALTER TABLE public.certificates ADD COLUMN icon text;

-- Make date column nullable since we're removing it from the form
ALTER TABLE public.certificates ALTER COLUMN date DROP NOT NULL;
ALTER TABLE public.certificates ALTER COLUMN date SET DEFAULT '';