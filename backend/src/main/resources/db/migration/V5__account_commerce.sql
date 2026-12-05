CREATE TABLE account_addresses (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    details jsonb NOT NULL
);
CREATE INDEX account_addresses_owner_idx ON account_addresses (account_id, id);

CREATE TABLE account_test_cards (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    last_four char(4) NOT NULL,
    expire_month integer NOT NULL CHECK (expire_month BETWEEN 1 AND 12),
    expire_year integer NOT NULL CHECK (expire_year BETWEEN 2000 AND 9999),
    name_on_card text NOT NULL
);
CREATE INDEX account_test_cards_owner_idx ON account_test_cards (account_id, id);

CREATE TABLE account_orders (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    request_key uuid NOT NULL,
    request_details jsonb NOT NULL,
    order_date timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    price numeric(14, 2) NOT NULL CHECK (price >= 0),
    order_details jsonb NOT NULL,
    UNIQUE (account_id, request_key)
);
CREATE INDEX account_orders_history_idx ON account_orders (account_id, order_date DESC, id DESC);
