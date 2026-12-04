CREATE TABLE categories (
    id bigint PRIMARY KEY,
    code text NOT NULL UNIQUE,
    title text NOT NULL,
    img text NOT NULL,
    rating numeric NOT NULL,
    gender text NOT NULL
);

CREATE TABLE products (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    description text NOT NULL,
    price numeric NOT NULL CHECK (price >= 0),
    stock integer NOT NULL CHECK (stock >= 0),
    store_id bigint NOT NULL,
    category_id bigint NOT NULL REFERENCES categories(id),
    rating numeric NOT NULL,
    sell_count integer NOT NULL CHECK (sell_count >= 0),
    images jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(images) = 'array')
);

CREATE INDEX products_category_id_idx ON products (category_id);
