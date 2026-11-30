-- A character's setting: the location shown behind their portrait on the
-- sheet (app/lib/backdrops.ts), graded through the current theme. Null is
-- "None", the plain backing. The key is checked by the app; the length
-- check only keeps junk out.
alter table public.characters
  add column backdrop text check (backdrop is null or char_length(backdrop) <= 32);
