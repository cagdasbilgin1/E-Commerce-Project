CREATE TABLE account_cart_items (
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    product_id bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10000),
    checked boolean NOT NULL DEFAULT true,
    added_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (account_id, product_id)
);

CREATE TABLE account_cart_changes (
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    request_key uuid NOT NULL,
    request_details jsonb NOT NULL,
    PRIMARY KEY (account_id, request_key)
);
