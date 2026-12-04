CREATE TABLE accounts (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL UNIQUE,
    name text NOT NULL,
    password_hash text NOT NULL,
    role_id integer NOT NULL CHECK (role_id IN (2, 3)),
    store jsonb,
    verified_at timestamptz,
    activation_digest text,
    activation_expires_at timestamptz,
    activation_sent_at timestamptz,
    failed_logins integer NOT NULL DEFAULT 0,
    login_window_started_at timestamptz
);

CREATE UNIQUE INDEX accounts_activation_digest ON accounts (activation_digest)
    WHERE activation_digest IS NOT NULL;

CREATE TABLE account_sessions (
    digest text PRIMARY KEY,
    account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
