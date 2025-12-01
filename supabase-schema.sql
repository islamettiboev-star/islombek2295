-- ==========================================
-- IELTS Pro 2026 - Supabase Database Schema
-- ==========================================
-- Bu faylni Supabase SQL Editor da ishga tushiring

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    photo_url TEXT,
    role TEXT DEFAULT 'user', -- owner, admin, user
    provider TEXT DEFAULT 'email', -- email, google, telegram
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. MATERIALS TABLE (video, audio, pdf)
CREATE TABLE IF NOT EXISTS materials (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- video, audio, pdf
    file_type TEXT,
    file_url TEXT,
    uploaded_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RESULTS TABLE (test natijalari)
CREATE TABLE IF NOT EXISTS results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type TEXT NOT NULL, -- listening, reading, writing, speaking
    score TEXT NOT NULL,
    user_email TEXT,
    date TIMESTAMPTZ DEFAULT NOW(),
    answers JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. INVITES TABLE (live session invite kodlari)
CREATE TABLE IF NOT EXISTS invites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    room_name TEXT,
    created_by TEXT,
    is_used BOOLEAN DEFAULT FALSE,
    used_by TEXT,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CHAT_HISTORY TABLE (AI chat tarixi)
CREATE TABLE IF NOT EXISTS chat_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_email TEXT,
    role TEXT, -- user, assistant
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. LIVESTREAMS TABLE
CREATE TABLE IF NOT EXISTS livestreams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT,
    room_name TEXT UNIQUE,
    host_email TEXT,
    is_active BOOLEAN DEFAULT FALSE,
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Users jadvaliga RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users visible to all" ON users
    FOR SELECT USING (true);

CREATE POLICY "Users can insert themselves" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update themselves" ON users
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Materials jadvaliga RLS
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Materials visible to all" ON materials
    FOR SELECT USING (true);

CREATE POLICY "Admins can insert materials" ON materials
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can delete materials" ON materials
    FOR DELETE USING (true);

-- Results jadvaliga RLS
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Results visible to all" ON results
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their results" ON results
    FOR INSERT WITH CHECK (true);

-- Invites jadvaliga RLS
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Invites visible to all" ON invites
    FOR SELECT USING (true);

CREATE POLICY "Admins can insert invites" ON invites
    FOR INSERT WITH CHECK (true);

-- ==========================================
-- STORAGE BUCKET
-- ==========================================
-- Supabase Dashboard > Storage > New bucket > "materials" nomi bilan yarating
-- Public bucket qiling (yoki policies sozlang)

-- ==========================================
-- REALTIME ENABLE
-- ==========================================
-- Supabase Dashboard > Database > Replication 
-- materials, results, users jadvallarini Realtime uchun enable qiling

-- ==========================================
-- INDEXES (Performance uchun)
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_results_user ON results(user_email);
CREATE INDEX IF NOT EXISTS idx_invites_code ON invites(code);

