-- Add manual ordering for certificates so newly added items appear after existing ones
ALTER TABLE public.certificates
ADD COLUMN IF NOT EXISTS sort_order integer;

-- Backfill existing rows in chronological order (oldest first)
WITH ordered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS rn
  FROM public.certificates
)
UPDATE public.certificates c
SET sort_order = o.rn
FROM ordered o
WHERE c.id = o.id
  AND c.sort_order IS NULL;

-- Ensure sort_order is always present going forward
ALTER TABLE public.certificates
ALTER COLUMN sort_order SET NOT NULL;

-- Helpful index for ordering
CREATE INDEX IF NOT EXISTS idx_certificates_sort_order
ON public.certificates(sort_order);

-- Auto-append: new certificates get the next sort_order so they show last
CREATE OR REPLACE FUNCTION public.set_certificates_sort_order()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.sort_order IS NULL THEN
    SELECT COALESCE(MAX(sort_order), 0) + 1 INTO NEW.sort_order
    FROM public.certificates;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_certificates_sort_order ON public.certificates;
CREATE TRIGGER trg_set_certificates_sort_order
BEFORE INSERT ON public.certificates
FOR EACH ROW
EXECUTE FUNCTION public.set_certificates_sort_order();

-- Keep updated_at current (existing function already present)
DROP TRIGGER IF EXISTS update_certificates_updated_at ON public.certificates;
CREATE TRIGGER update_certificates_updated_at
BEFORE UPDATE ON public.certificates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
