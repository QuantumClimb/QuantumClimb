-- Festival awards and selections per project, with uploaded laurel and certificate.
-- Safe to run more than once: a project that already has awards is left alone.
alter table public.ai_projects add column if not exists awards jsonb not null default '[]'::jsonb; -- {event, year, result, category, laurel, certificate}[]

update public.ai_projects set updated_at = now(), awards = $j$[{"event": "CLIFF", "year": "2026", "result": "Winner", "category": "Best Character Design (AI)", "laurel": "", "certificate": ""}, {"event": "CLIFF", "year": "2026", "result": "Nominee", "category": "Best AI Film", "laurel": "", "certificate": ""}, {"event": "The Caravan International Film Festival", "year": "", "result": "Honorable Mention", "category": "", "laurel": "", "certificate": ""}, {"event": "Kodaikanal Film Festival", "year": "", "result": "Official Selection", "category": "", "laurel": "", "certificate": ""}]$j$::jsonb
where slug = 'bad-mary' and awards = '[]'::jsonb;

update public.ai_projects set updated_at = now(), awards = $j$[{"event": "CLIFF", "year": "2026", "result": "Nominee", "category": "Best AI Film", "laurel": "", "certificate": ""}, {"event": "The Caravan International Film Festival", "year": "", "result": "Honorable Mention", "category": "", "laurel": "", "certificate": ""}, {"event": "Kodaikanal Film Festival", "year": "", "result": "Official Selection", "category": "", "laurel": "", "certificate": ""}]$j$::jsonb
where slug = 'maharaja-city' and awards = '[]'::jsonb;

update public.ai_projects set updated_at = now(), awards = $j$[{"event": "Kodaikanal Film Festival", "year": "", "result": "Official Selection", "category": "", "laurel": "", "certificate": ""}]$j$::jsonb
where slug = 'mr-president' and awards = '[]'::jsonb;

update public.ai_projects set updated_at = now(), awards = $j$[{"event": "Kodaikanal Film Festival", "year": "", "result": "Official Selection", "category": "", "laurel": "", "certificate": ""}]$j$::jsonb
where slug = 'the-draper-files' and awards = '[]'::jsonb;
