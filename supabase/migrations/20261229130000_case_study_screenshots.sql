-- Screenshots for the website project pages (files in public/images/work/).
-- Only fills empty galleries, so pictures added or removed in admin are left alone.

update public.case_studies set gallery = jsonb_build_array('/images/work/alpha-executive-business-center/1.webp', '/images/work/alpha-executive-business-center/2.webp', '/images/work/alpha-executive-business-center/3.webp', '/images/work/alpha-executive-business-center/mobile.webp'), updated_at = now()
where slug = 'alpha-executive-business-center' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/calvino-torvani/1.webp', '/images/work/calvino-torvani/2.webp', '/images/work/calvino-torvani/3.webp', '/images/work/calvino-torvani/mobile.webp'), updated_at = now()
where slug = 'calvino-torvani' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/dj-lollipop/1.webp', '/images/work/dj-lollipop/2.webp', '/images/work/dj-lollipop/3.webp', '/images/work/dj-lollipop/mobile.webp'), updated_at = now()
where slug = 'dj-lollipop' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/dj-mc-dave/1.webp', '/images/work/dj-mc-dave/2.webp', '/images/work/dj-mc-dave/3.webp', '/images/work/dj-mc-dave/mobile.webp'), updated_at = now()
where slug = 'dj-mc-dave' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/exclusive-closer/1.webp', '/images/work/exclusive-closer/2.webp', '/images/work/exclusive-closer/3.webp', '/images/work/exclusive-closer/mobile.webp'), updated_at = now()
where slug = 'exclusive-closer' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/informint/1.webp', '/images/work/informint/2.webp', '/images/work/informint/3.webp', '/images/work/informint/mobile.webp'), updated_at = now()
where slug = 'informint' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/omnivoid-labs/1.webp', '/images/work/omnivoid-labs/2.webp', '/images/work/omnivoid-labs/mobile.webp'), updated_at = now()
where slug = 'omnivoid-labs' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/quantum-radio/1.webp', '/images/work/quantum-radio/2.webp', '/images/work/quantum-radio/3.webp', '/images/work/quantum-radio/mobile.webp'), updated_at = now()
where slug = 'quantum-radio' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/red-apple-viewer/1.webp', '/images/work/red-apple-viewer/2.webp', '/images/work/red-apple-viewer/3.webp', '/images/work/red-apple-viewer/mobile.webp'), updated_at = now()
where slug = 'red-apple-viewer' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/the-listening-room/1.webp', '/images/work/the-listening-room/2.webp', '/images/work/the-listening-room/3.webp', '/images/work/the-listening-room/mobile.webp'), updated_at = now()
where slug = 'the-listening-room' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/true-bass-entertainment/1.webp', '/images/work/true-bass-entertainment/2.webp', '/images/work/true-bass-entertainment/3.webp', '/images/work/true-bass-entertainment/mobile.webp'), updated_at = now()
where slug = 'true-bass-entertainment' and gallery = '[]'::jsonb;
update public.case_studies set gallery = jsonb_build_array('/images/work/vtx-virtual-training/1.webp'), updated_at = now()
where slug = 'vtx-virtual-training' and gallery = '[]'::jsonb;
