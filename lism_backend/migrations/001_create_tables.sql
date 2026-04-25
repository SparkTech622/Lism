-- =============================================================================
-- Micro-LIMS  —  Initial schema + seed data
-- Run automatically by sqlx::migrate!() on every backend startup.
-- Safe to re-run: every statement uses IF NOT EXISTS / ON CONFLICT DO NOTHING.
-- =============================================================================

-- ── Extensions ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Users ─────────────────────────────────────────────────────────────────────
-- Stores lab staff accounts. Passwords are bcrypt-hashed.
CREATE TABLE IF NOT EXISTS users (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    name          VARCHAR(128) NOT NULL,
    email         VARCHAR(256) NOT NULL UNIQUE,
    employee_id   VARCHAR(64)  NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(32)  NOT NULL DEFAULT 'lab_technician',
    -- role is one of: lab_technician | analyst | manager
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Products ──────────────────────────────────────────────────────────────────
-- Product categories (Detergents, Sweets, …).
-- methods_list is a text array of method codes linked to this product.
CREATE TABLE IF NOT EXISTS products (
    id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(128) NOT NULL UNIQUE,
    icon        VARCHAR(16)  NOT NULL DEFAULT '🧪',
    color       VARCHAR(16)  NOT NULL DEFAULT '#00e5c3',
    count       INTEGER      NOT NULL DEFAULT 0,
    methods_list TEXT[]      NOT NULL DEFAULT '{}',
    description TEXT         NOT NULL DEFAULT ''
);

-- ── Methods ───────────────────────────────────────────────────────────────────
-- Analysis methods. Each has a set of parameters with acceptance limits.
CREATE TABLE IF NOT EXISTS methods (
    id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    code        VARCHAR(64)  NOT NULL UNIQUE,
    name        VARCHAR(256) NOT NULL,
    category    VARCHAR(128) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Method parameters ─────────────────────────────────────────────────────────
-- One row per parameter per method.
-- param_type: numeric | pass_fail | text
CREATE TABLE IF NOT EXISTS method_parameters (
    id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    method_id   UUID         NOT NULL REFERENCES methods(id) ON DELETE CASCADE,
    name        VARCHAR(128) NOT NULL,
    unit        VARCHAR(32)  NOT NULL DEFAULT '',
    min_value   DOUBLE PRECISION,        -- NULL means no lower bound
    max_value   DOUBLE PRECISION,        -- NULL means no upper bound
    param_type  VARCHAR(32)  NOT NULL DEFAULT 'numeric',
    sort_order  INTEGER      NOT NULL DEFAULT 0
);

-- ── Reagents ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reagents (
    id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(256) NOT NULL,
    cas         VARCHAR(64)  NOT NULL DEFAULT '--',
    unit        VARCHAR(32)  NOT NULL,
    current_qty INTEGER      NOT NULL DEFAULT 0,
    max_qty     INTEGER      NOT NULL,
    min_qty     INTEGER      NOT NULL,
    expiry      DATE         NOT NULL,
    location    VARCHAR(128) NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Samples ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS samples (
    id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    code        VARCHAR(64)  NOT NULL UNIQUE,
    batch       VARCHAR(64)  NOT NULL,
    product     VARCHAR(128) NOT NULL DEFAULT '',
    status      VARCHAR(32)  NOT NULL DEFAULT 'pending',
    -- status: pending | inprogress | completed | rejected
    tests       INTEGER      NOT NULL DEFAULT 0,
    passed      INTEGER      NOT NULL DEFAULT 0,
    received    DATE         NOT NULL DEFAULT CURRENT_DATE,
    created_by  UUID         REFERENCES users(id),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Company branding ──────────────────────────────────────────────────────────
-- Single-row table. Row is always id = 1.
CREATE TABLE IF NOT EXISTS company (
    id            INTEGER      PRIMARY KEY DEFAULT 1,
    name          VARCHAR(256) NOT NULL DEFAULT 'My Lab',
    tagline       VARCHAR(256) NOT NULL DEFAULT 'Quality Division',
    primary_color VARCHAR(16)  NOT NULL DEFAULT '#00e5c3',
    logo          VARCHAR(8)   NOT NULL DEFAULT 'ML',
    CONSTRAINT single_row CHECK (id = 1)
);

-- =============================================================================
-- SEED DATA
-- ON CONFLICT DO NOTHING = safe to re-run on every startup without duplicates
-- =============================================================================

-- ── Seed: admin user  (password: Admin123!) ───────────────────────────────────
-- bcrypt hash of "Admin123!" at cost 12
INSERT INTO users (id, name, email, employee_id, password_hash, role)
VALUES (
    uuid_generate_v4(),
    'Lab Admin',
    'admin@lab.com',
    'EMP-0001',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/Sg6bEHy3i',
    'manager'
)
ON CONFLICT (email) DO NOTHING;

-- ── Seed: product sections ────────────────────────────────────────────────────
INSERT INTO products (name, icon, color, count, methods_list, description) VALUES
('Detergents',            '🧴', '#4d9fff', 24, ARRAY['ISO-4316','QA-MICRO-01'],               'Liquid and powder cleaning products'),
('Sweets & Confectionery','🍬', '#f5a623', 18, ARRAY['ISO-8968','ASTM-D1762','ISO-2171'],     'Candies, chocolates and confectionery'),
('Beverages',             '🧃', '#00e5c3', 11, ARRAY['ISO-4316','QA-MICRO-01'],               'Juices, soft drinks and bottled water'),
('Cosmetics',             '💄', '#ff3d5a',  7, ARRAY['ISO-4316','QA-MICRO-01','QA-ORG-01'], 'Skin care and personal care products')
ON CONFLICT (name) DO NOTHING;

-- ── Seed: methods ─────────────────────────────────────────────────────────────
INSERT INTO methods (id, code, name, category) VALUES
('11111111-0000-0000-0000-000000000001', 'ISO-4316',    'pH Determination',       'Physical'),
('11111111-0000-0000-0000-000000000002', 'ASTM-D1762',  'Moisture Content',       'Chemical'),
('11111111-0000-0000-0000-000000000003', 'ISO-2171',    'Ash Content',            'Chemical'),
('11111111-0000-0000-0000-000000000004', 'QA-MICRO-01', 'Microbial Count',        'Microbiological'),
('11111111-0000-0000-0000-000000000005', 'ISO-8968',    'Protein Content',        'Nutritional'),
('11111111-0000-0000-0000-000000000006', 'QA-ORG-01',   'Organoleptic Assessment','Sensory')
ON CONFLICT (code) DO NOTHING;

-- ── Seed: method parameters ───────────────────────────────────────────────────
INSERT INTO method_parameters (method_id, name, unit, min_value, max_value, param_type, sort_order) VALUES
-- ISO-4316: pH
('11111111-0000-0000-0000-000000000001', 'pH',          'pH',  6.5,  7.5,   'numeric',   0),
('11111111-0000-0000-0000-000000000001', 'Temperature', '°C',  20.0, 25.0,  'numeric',   1),
-- ASTM-D1762: Moisture
('11111111-0000-0000-0000-000000000002', 'Moisture',    '%',   NULL, 5.0,   'numeric',   0),
('11111111-0000-0000-0000-000000000002', 'Drying temp', '°C',  103,  107,   'numeric',   1),
-- ISO-2171: Ash
('11111111-0000-0000-0000-000000000003', 'Ash',         '%',   NULL, 0.6,   'numeric',   0),
-- QA-MICRO-01: Microbial
('11111111-0000-0000-0000-000000000004', 'TPC',         'CFU/g', NULL, 1000, 'numeric',  0),
('11111111-0000-0000-0000-000000000004', 'E.coli',      'CFU/g', NULL, 0,    'numeric',  1),
('11111111-0000-0000-0000-000000000004', 'Sterility',   '',    NULL, NULL,  'pass_fail', 2),
-- ISO-8968: Protein
('11111111-0000-0000-0000-000000000005', 'Protein',     '%',   18.0, 22.0,  'numeric',   0),
-- QA-ORG-01: Organoleptic
('11111111-0000-0000-0000-000000000006', 'Colour',      '',    NULL, NULL,  'text',      0),
('11111111-0000-0000-0000-000000000006', 'Odour',       '',    NULL, NULL,  'pass_fail', 1),
('11111111-0000-0000-0000-000000000006', 'Texture',     '',    NULL, NULL,  'pass_fail', 2);

-- ── Seed: reagents ────────────────────────────────────────────────────────────
INSERT INTO reagents (name, cas, unit, current_qty, max_qty, min_qty, expiry, location) VALUES
('Hydrochloric Acid (HCl)', '7647-01-0', 'mL', 320, 500,  100, '2025-12-15', 'Cabinet A-2'),
('Sodium Hydroxide (NaOH)', '1310-73-2', 'g',   45, 500,   50, '2026-03-20', 'Cabinet A-3'),
('Buffer Solution pH 7',    '--',        'mL', 180, 250,   50, '2025-06-10', 'Fridge B-1'),
('Ethanol 96%',             '64-17-5',  'mL', 800, 1000, 200, '2026-01-01', 'Cabinet C-1'),
('Phenolphthalein',         '77-09-8',  'mL',  30, 100,   40, '2025-09-30', 'Shelf D-2')
ON CONFLICT DO NOTHING;

-- ── Seed: sample data ─────────────────────────────────────────────────────────
INSERT INTO samples (code, batch, product, status, tests, passed, received) VALUES
('QA-2025-001', 'B-1042', 'Detergents', 'completed',  3, 3, '2025-04-20'),
('QA-2025-002', 'B-1043', 'Sweets',     'inprogress', 4, 2, '2025-04-21'),
('QA-2025-003', 'B-1043', 'Sweets',     'pending',    2, 0, '2025-04-22'),
('QA-2025-004', 'B-1044', 'Detergents', 'rejected',   3, 1, '2025-04-22'),
('QA-2025-005', 'B-1045', 'Beverages',  'inprogress', 2, 2, '2025-04-23')
ON CONFLICT (code) DO NOTHING;

-- ── Seed: company branding ────────────────────────────────────────────────────
INSERT INTO company (id, name, tagline, primary_color, logo)
VALUES (1, 'Qualab Technologies', 'Quality Analytics Division', '#00e5c3', 'QL')
ON CONFLICT (id) DO NOTHING;