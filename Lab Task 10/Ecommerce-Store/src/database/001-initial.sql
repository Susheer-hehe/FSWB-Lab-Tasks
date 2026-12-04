CREATE TABLE products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  description text NOT NULL,
  category text NOT NULL,
  image text NOT NULL,
  rating jsonb NOT NULL DEFAULT '{"rate": 0, "count": 0}'
);

CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username text NOT NULL UNIQUE,
  email text NOT NULL,
  password_hash text NOT NULL,
  name jsonb NOT NULL,
  phone text NOT NULL
);

CREATE TABLE carts (
  user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
  user_id integer NOT NULL REFERENCES carts(user_id) ON DELETE CASCADE,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity bigint NOT NULL CHECK (quantity BETWEEN 1 AND 9007199254740991),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE orders (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  products jsonb NOT NULL CHECK (jsonb_typeof(products) = 'array'),
  date date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'shipped', 'delivered'))
);

CREATE INDEX orders_user_id_idx ON orders (user_id);
CREATE INDEX cart_items_product_id_idx ON cart_items (product_id);

INSERT INTO products (title, price, description, category, image, rating) VALUES
  ('Premium Cast Iron Pan', 49.99, 'Heavy-duty cast iron skillet perfect for all stovetops and oven use.', 'kitchen', 'https://placehold.co/300?text=CastIron', '{"rate": 4.5, "count": 120}'),
  ('Linen Table Runner', 24.99, 'Natural linen runner that adds warmth to any dining table.', 'linens', 'https://placehold.co/300?text=Linen', '{"rate": 4.2, "count": 85}'),
  ('Soy Wax Candle – Cedar & Pine', 14.99, 'Hand-poured soy wax candle with a cedar and pine scent. Burns 50+ hours.', 'candles', 'https://placehold.co/300?text=Candle', '{"rate": 4.8, "count": 200}'),
  ('Stoneware Mug Set (4pc)', 34.99, 'Set of 4 handmade stoneware mugs, dishwasher safe.', 'kitchen', 'https://placehold.co/300?text=Mugs', '{"rate": 4.6, "count": 95}'),
  ('Merino Wool Throw Blanket', 59.99, 'Soft merino wool throw blanket, perfect for cooler evenings.', 'linens', 'https://placehold.co/300?text=Blanket', '{"rate": 4.7, "count": 150}'),
  ('Ceramic Serving Bowl', 29.99, 'Large hand-thrown ceramic serving bowl, food-safe glaze.', 'kitchen', 'https://placehold.co/300?text=Bowl', '{"rate": 4.3, "count": 60}');

INSERT INTO users (username, email, password_hash, name, phone) VALUES
  ('johnd', 'john@example.com',
   '3bca44a30d842849fee557d1f8c11c3a:2bf8aa1432ff894757a2017a0dedfb50171aaf70aefe60eaf5b8b5693f4c150033f3808adf59d21e6e295d1a0b4ef153f06422632a948565cdea08078a5347aa',
   '{"firstname": "John", "lastname": "Doe"}', '1-570-236-7033');
