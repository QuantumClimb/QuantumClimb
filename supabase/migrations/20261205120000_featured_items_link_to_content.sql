-- Featured items become pointers to existing content (a showcase video or a portfolio
-- item) plus a short logline ("blurb"), an optional slide image and a home-page order.
-- Title, thumbnail and full description are read live from the linked item.
-- Safe to run more than once.

-- 1. MAHARAJA CITY belongs in the AI Film Showcase (ai_video), shown first.
insert into public.site_videos (section, title, description, video_url, sort_order)
select 'ai_video', 'MAHARAJA CITY', 'MAHARAJA CITY, an AI film by Quantum Climb.', 'https://youtu.be/SsriMnaU4nE', 5
where not exists (
  select 1 from public.site_videos where video_url like '%SsriMnaU4nE%'
);

-- 2. Pointer and logline columns.
alter table public.featured_items
  add column if not exists item_type text,
  add column if not exists item_id uuid,
  add column if not exists blurb text;

-- 3. Convert the original standalone slides (only while the old columns still exist).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'featured_items' and column_name = 'title'
  ) then
    -- MAHARAJA CITY slide -> the new AI Film Showcase video.
    execute $sql$
      update public.featured_items f
      set item_type = 'site_video', item_id = sv.id
      from public.site_videos sv
      where f.item_id is null
        and f.title ilike 'MAHARAJA CITY'
        and sv.video_url like '%SsriMnaU4nE%'
    $sql$;

    -- Slides whose YouTube link matches a showcase video (e.g. Avengers).
    execute $sql$
      update public.featured_items f
      set item_type = 'site_video', item_id = sv.id
      from public.site_videos sv
      where f.item_id is null
        and f.video_url is not null
        and sv.video_url = f.video_url
    $sql$;

    -- Slides whose title matches a website in the portfolio (e.g. Alpha).
    execute $sql$
      update public.featured_items f
      set item_type = 'portfolio_item', item_id = p.id
      from public.portfolio_items p
      where f.item_id is null
        and lower(p.title) = lower(f.title)
    $sql$;

    -- The old short description becomes the logline; images are inherited from the item.
    execute $sql$
      update public.featured_items
      set blurb = coalesce(blurb, description), image_url = null
    $sql$;
  end if;
end
$$;

-- 4. Anything that could not be linked to real content is dropped.
delete from public.featured_items where item_id is null or item_type is null;

-- 5. Constraints.
alter table public.featured_items alter column item_type set not null;
alter table public.featured_items alter column item_id set not null;

alter table public.featured_items drop constraint if exists featured_items_item_type_check;
alter table public.featured_items
  add constraint featured_items_item_type_check check (item_type in ('site_video', 'portfolio_item'));

alter table public.featured_items drop constraint if exists featured_items_item_unique;
alter table public.featured_items
  add constraint featured_items_item_unique unique (item_type, item_id);

-- 6. Old standalone-slide columns are no longer used.
alter table public.featured_items
  drop column if exists eyebrow,
  drop column if exists title,
  drop column if exists description,
  drop column if exists video_url,
  drop column if exists link_target;

-- 7. Let the API see the new shape immediately.
notify pgrst, 'reload schema';
