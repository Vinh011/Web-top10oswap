-- =============================================================================
-- VulnLab seed data — 100% fake accounts/data, safe to attack.
-- =============================================================================

-- Cast used across the A01 (IDOR / broken access control) and A07
-- (session fixation) labs.
INSERT INTO app_users (username, password_md5, role, balance) VALUES
    ('alice',  md5('alice123'),    'user',  250.00),
    ('bob',    md5('password123'), 'user',  40.00),
    ('admin',  md5('admin123'),    'admin', 0.00),
    ('victim', md5('victim2024'),  'user',  500.00),
    -- Dedicated user for the A02 "crack the leaked MD5 dump" lab, kept
    -- separate from the cast above so each challenge stays self-contained.
    ('legacy_admin', md5('qwerty123'), 'admin', 0.00),
    -- Dedicated demo account for the A04 negative-quantity purchase lab.
    ('shopper', md5('shopper123'), 'user', 100.00);

-- Alice's own order (what she's supposed to see).
INSERT INTO orders (user_id, item, note, amount)
VALUES ((SELECT id FROM app_users WHERE username = 'alice'), 'VulnLab Sticker Pack', 'Thanks for your order!', 9.99);

-- Bob's order holds the IDOR flag in a field only the *owner* should ever see.
INSERT INTO orders (user_id, item, note, amount)
VALUES (
    (SELECT id FROM app_users WHERE username = 'bob'),
    'VulnLab Hoodie (private invoice)',
    'FLAG{a01_idor_peek_at_others_orders} -- this note should never be visible to anyone but bob!',
    59.99
);

INSERT INTO products (name, price, stock) VALUES
    ('VulnLab Sticker Pack', 4.99, 500),
    ('VulnLab Hoodie', 49.99, 100),
    ('VulnLab Mug', 12.50, 200);
