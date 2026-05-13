-- ============================================================
-- GymPro Management App — Supabase Database Schema
-- ============================================================
-- Run this entire file in the Supabase SQL Editor.
-- Go to: https://supabase.com/dashboard → your project → SQL Editor
-- ============================================================


-- ============================================================
-- 1. MEMBERS TABLE
-- Stores every gym member's profile and membership details.
-- ============================================================
CREATE TABLE IF NOT EXISTS members (
  id                     UUID          DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name              TEXT          NOT NULL,
  age                    INTEGER       CHECK (age > 0 AND age < 120),
  phone_number           TEXT          NOT NULL,
  email                  TEXT,
  membership_start_date  DATE          NOT NULL,
  membership_type        TEXT          NOT NULL CHECK (membership_type IN ('Monthly', 'Quarterly', 'Yearly')),
  amount_paid            DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_status         TEXT          NOT NULL CHECK (payment_status IN ('Paid', 'Owing', 'Partial')),
  notes                  TEXT,
  created_at             TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 2. PAYMENTS TABLE
-- Logs every individual payment transaction for a member.
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id              UUID          DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id       UUID          NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount          DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_date    DATE          NOT NULL DEFAULT CURRENT_DATE,
  payment_method  TEXT          NOT NULL CHECK (payment_method IN ('Cash', 'Mobile Money')),
  notes           TEXT,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 3. ATTENDANCE TABLE
-- Records each daily check-in for a member.
-- A unique constraint prevents double check-ins on the same day.
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id      UUID        NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  check_in_time  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  date           DATE        NOT NULL DEFAULT CURRENT_DATE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Prevent duplicate check-ins on the same day
  UNIQUE (member_id, date)
);


-- ============================================================
-- 4. AUTO-UPDATE updated_at ON MEMBERS
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================================
-- 5. INDEXES FOR QUERY PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_payments_member_id    ON payments(member_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id  ON attendance(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date       ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_members_payment_status ON members(payment_status);


-- ============================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- Only authenticated users (the single admin) can read/write data.
-- The anon key is used in the client but RLS blocks all public access.
-- ============================================================

ALTER TABLE members    ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- MEMBERS policies
CREATE POLICY "Auth users can select members"
  ON members FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can insert members"
  ON members FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update members"
  ON members FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete members"
  ON members FOR DELETE USING (auth.uid() IS NOT NULL);

-- PAYMENTS policies
CREATE POLICY "Auth users can select payments"
  ON payments FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can insert payments"
  ON payments FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update payments"
  ON payments FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete payments"
  ON payments FOR DELETE USING (auth.uid() IS NOT NULL);

-- ATTENDANCE policies
CREATE POLICY "Auth users can select attendance"
  ON attendance FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can insert attendance"
  ON attendance FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update attendance"
  ON attendance FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete attendance"
  ON attendance FOR DELETE USING (auth.uid() IS NOT NULL);


-- ============================================================
-- DONE! Now head to Authentication → Users in Supabase dashboard
-- and create your admin user account manually.
-- ============================================================
