-- Sample products for development. Safe to delete later:
--   delete from public.products where description like '[sample]%';

-- Let the app receive live changes to products (stock updates)
alter publication supabase_realtime add table public.products;

insert into public.products
  (name, description, price, category, in_stock, stock_count, pet_species)
values
  ('Chicken & Rice Dry Dog Food, 12 lb', '[sample] Adult dog kibble', 34.99, 'Food', true, 40, '{dog}'),
  ('Grain-Free Salmon Cat Food, 6 lb', '[sample] Adult cat kibble', 27.50, 'Food', true, 25, '{cat}'),
  ('Puppy Training Treats, 8 oz', '[sample] Small soft treats', 6.99, 'Treats', true, 120, '{dog}'),
  ('Catnip Crunchies, 4 oz', '[sample] Crunchy cat treats', 4.49, 'Treats', true, 80, '{cat}'),
  ('Seed Mix for Parakeets, 2 lb', '[sample] Daily seed blend', 9.99, 'Food', true, 30, '{bird}'),
  ('Timothy Hay, 24 oz', '[sample] Fresh hay for rabbits', 12.25, 'Food', true, 18, '{rabbit}'),
  ('Rope Tug Toy', '[sample] Durable cotton rope', 8.99, 'Toys', true, 60, '{dog}'),
  ('Feather Wand Toy', '[sample] Interactive cat toy', 5.99, 'Toys', false, 0, '{cat}'),
  ('Adjustable Nylon Collar', '[sample] Reflective collar', 11.99, 'Supplies', true, 45, '{dog,cat}'),
  ('Stainless Steel Pet Bowl', '[sample] Non-slip base', 10.49, 'Supplies', true, 70, '{dog,cat,rabbit}'),
  ('Clumping Cat Litter, 20 lb', '[sample] Low-dust litter', 18.75, 'Supplies', false, 0, '{cat}'),
  ('Flea & Tick Chews for Dogs', '[sample] Monthly chewable', 39.99, 'Health', true, 22, '{dog}');
