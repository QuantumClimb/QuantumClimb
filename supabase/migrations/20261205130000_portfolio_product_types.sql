-- Allow product entries (games, plugins, apps) in portfolio_items.
-- The admin "Products" tab creates these; featuring one on the home page links to the Products page.
-- Legacy types (video, image, music) stay allowed so no existing row breaks.
alter table public.portfolio_items drop constraint if exists portfolio_items_content_type_check;
alter table public.portfolio_items
  add constraint portfolio_items_content_type_check
  check (content_type in ('video', 'image', 'music', 'website', 'game', 'plugin', 'app'));

notify pgrst, 'reload schema';
