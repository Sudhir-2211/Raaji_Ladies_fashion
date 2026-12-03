-- Populate the existing price editor without deleting or replacing custom entries.
BEGIN;

UPDATE public.prices
SET name = 'Blouse Tailoring', price_text = '₹300–₹1,000',
    service_id = '55555555-5555-5555-5555-555555555550'
WHERE id = '66666666-6666-6666-6666-000000000001'
  AND name = 'Blouse Tailoring Guidance' AND price_text = 'Estimate Upon Review'
  AND EXISTS (SELECT 1 FROM public.services WHERE id = '55555555-5555-5555-5555-555555555550');

UPDATE public.prices p
SET name = v.name, price_text = v.amount, service_id = v.service_id
FROM (VALUES
  ('66666666-6666-6666-6666-000000000002'::uuid, 'Salwar, Anarkali & Kurti Suit Guidance', 'Salwar, Anarkali & Kurti Tailoring', '₹500–₹1,800', '55555555-5555-5555-5555-555555555551'::uuid),
  ('66666666-6666-6666-6666-000000000003'::uuid, 'Lehengas & Festive Ensembles Guidance', 'Lehengas & Festive Wear', '₹1,200–₹4,500', '55555555-5555-5555-5555-555555555552'::uuid),
  ('66666666-6666-6666-6666-000000000004'::uuid, 'Saree Care & Finishing Guidance', 'Saree Care & Finishing', '₹80–₹400', '55555555-5555-5555-5555-555555555553'::uuid)
) AS v(id, old_name, name, amount, service_id)
WHERE p.id = v.id AND p.name = v.old_name
  AND p.price_text IN ('Estimate Upon Review', 'Confirmed Upon Consultation')
  AND EXISTS (SELECT 1 FROM public.services WHERE id = v.service_id);

INSERT INTO public.prices (id, service_id, name, price_text, display_order, is_active)
SELECT s.id, s.id, s.name,
  CASE s.slug
    WHEN 'bridal' THEN '₹1,500–₹8,000'
    WHEN 'aari-work' THEN '₹1,500–₹6,000'
    WHEN 'embroidery' THEN '₹700–₹4,000'
    WHEN 'scallop' THEN '₹800–₹2,500'
    WHEN 'designer-blouses' THEN '₹700–₹2,500'
    ELSE 'Ask for an estimate'
  END, s.display_order, true
FROM public.services s
WHERE s.is_active AND NOT EXISTS (
  SELECT 1 FROM public.prices p WHERE p.service_id = s.id
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.prices (id, name, price_text, display_order, is_active)
SELECT '66666666-6666-6666-6666-000000000006', 'Shirt stitching (example)', '₹350–₹8,000', 100, true
WHERE NOT EXISTS (SELECT 1 FROM public.prices WHERE name ILIKE '%shirt%')
ON CONFLICT (id) DO NOTHING;

UPDATE public.services
SET image_url = CASE id
  WHEN '55555555-5555-5555-5555-555555555550'::uuid THEN '/images/services/blouse-tailoring.webp'
  WHEN '55555555-5555-5555-5555-555555555551'::uuid THEN '/images/services/salwar-anarkali.webp'
  WHEN '55555555-5555-5555-5555-555555555552'::uuid THEN '/images/Bridal/IMG-20210619-WA0032.jpg'
  WHEN '55555555-5555-5555-5555-555555555553'::uuid THEN '/images/services/saree-finishing.webp'
  ELSE '/images/about/cutting-fabric.webp'
END
WHERE is_active AND nullif(btrim(image_url), '') IS NULL;

COMMIT;
