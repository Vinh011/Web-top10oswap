-- =============================================================================
-- VulnLab — extra seed data for the Easy/Medium/Hard variant challenges.
-- Runs only on a FRESH postgres volume (docker-entrypoint-initdb.d order),
-- so after adding this file you must recreate the volume:
--     docker compose down -v && docker compose up -d --build   (or ./reset.sh)
-- =============================================================================

-- Holds secrets that must NOT be reachable through the app's normal API, but
-- can be exfiltrated via SQL injection (A03 UNION-based + blind boolean).
CREATE TABLE app_secrets (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(50) UNIQUE NOT NULL,
    secret  TEXT NOT NULL
);

INSERT INTO app_secrets (name, secret) VALUES
    ('a03-union', 'FLAG{a03_union_based_sqli_data_exfiltration}'),
    ('a03-blind', 'FLAG{a03_blind_boolean_sqli_char_by_char}');
