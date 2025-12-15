-- Insert sample categories
INSERT INTO public.categories (name, description, image_url) VALUES
  ('Fresh Produce', 'Fruits, vegetables, and fresh herbs', '/placeholder.svg?height=200&width=200'),
  ('Dairy & Eggs', 'Milk, cheese, yogurt, and eggs', '/placeholder.svg?height=200&width=200'),
  ('Meat & Seafood', 'Fresh meat, poultry, and seafood', '/placeholder.svg?height=200&width=200'),
  ('Bakery', 'Bread, pastries, and baked goods', '/placeholder.svg?height=200&width=200'),
  ('Beverages', 'Juices, soft drinks, and water', '/placeholder.svg?height=200&width=200'),
  ('Pantry Staples', 'Rice, pasta, canned goods, and dry goods', '/placeholder.svg?height=200&width=200')
ON CONFLICT DO NOTHING;
