-- =============================================================================
-- VulnLab schema.
-- Runs automatically the FIRST time the postgres container initializes an
-- empty data volume (standard docker-entrypoint-initdb.d behavior).
-- =============================================================================

CREATE TABLE app_users (
    id                      SERIAL PRIMARY KEY,
    username                VARCHAR(50) UNIQUE NOT NULL,
    -- Intentionally unsalted MD5 (A02 Cryptographic Failures demo).
    password_md5            VARCHAR(32) NOT NULL,
    role                    VARCHAR(20) NOT NULL DEFAULT 'user',
    balance                 NUMERIC(12,2) NOT NULL DEFAULT 100.00,
    created_at              TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE orders (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES app_users(id),
    item        VARCHAR(120) NOT NULL,
    note        TEXT,
    amount      NUMERIC(12,2) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE products (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(120) NOT NULL,
    price   NUMERIC(12,2) NOT NULL,
    stock   INTEGER NOT NULL
);

-- Used by the A09 logging/monitoring lab. `source` distinguishes the
-- unmonitored endpoint from the monitored one so learners can compare.
CREATE TABLE security_logs (
    id          SERIAL PRIMARY KEY,
    source      VARCHAR(30) NOT NULL,
    event       VARCHAR(30) NOT NULL,
    username    VARCHAR(50),
    ip          VARCHAR(64),
    detail      TEXT,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

-- Used by the A04 forgot-password/OTP brute-force lab.
CREATE TABLE otp_codes (
    id          SERIAL PRIMARY KEY,
    username    VARCHAR(50) NOT NULL,
    code        VARCHAR(4) NOT NULL,
    used        BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);
