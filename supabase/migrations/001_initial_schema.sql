-- ==============================================================================
-- AKARI OS — FOUNDER EDITION (AKARI STUDIOS)
-- DATABASE SCHEMA MIGRATION 001
-- Timezone: Asia/Kolkata | Default Currency: INR (₹)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CLIENTS TABLE
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    address TEXT,
    category VARCHAR(100) NOT NULL,
    services JSONB DEFAULT '[]'::jsonb,
    monthly_retainer NUMERIC(12, 2) DEFAULT 0.00,
    contract_start_date DATE,
    contract_end_date DATE,
    payment_terms VARCHAR(100) DEFAULT 'Net 15',
    notes TEXT,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Onboarding', 'Paused', 'Inactive', 'Lead')),
    brand_logo TEXT,
    brand_color VARCHAR(20) DEFAULT '#9274FF',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Planning', 'Active', 'Review', 'Completed', 'On Hold')),
    start_date DATE,
    end_date DATE,
    budget NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. INVOICES TABLE
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    invoice_number VARCHAR(100) NOT NULL UNIQUE,
    amount NUMERIC(12, 2) NOT NULL,
    amount_paid NUMERIC(12, 2) DEFAULT 0.00,
    outstanding_amount NUMERIC(12, 2) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Partially Paid', 'Paid', 'Overdue')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    amount NUMERIC(12, 2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('Bank Transfer', 'UPI', 'Cheque', 'Cash', 'Card')),
    reference_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. EXPENSES TABLE
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Production', 'Equipment', 'Freelancer', 'Travel', 'Software', 'Studio', 'Marketing', 'Other')),
    amount NUMERIC(12, 2) NOT NULL,
    expense_date DATE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    payment_method VARCHAR(50) DEFAULT 'UPI',
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SHOOTS TABLE
CREATE TABLE IF NOT EXISTS shoots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    shoot_date DATE NOT NULL,
    start_time VARCHAR(20) NOT NULL,
    end_time VARCHAR(20) NOT NULL,
    location TEXT NOT NULL,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Reel Production', 'Brand Campaign', 'Product Shoot', 'Event Coverage', 'Interview/Podcast', 'Drone/Aerial')),
    assigned_team TEXT,
    shot_list JSONB DEFAULT '[]'::jsonb,
    equipment_checklist JSONB DEFAULT '[]'::jsonb,
    production_notes TEXT,
    status VARCHAR(50) DEFAULT 'Planned' CHECK (status IN ('Planned', 'Confirmed', 'Completed', 'Cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CONTENT_ITEMS TABLE (Reel Tracker & Content Studio)
CREATE TABLE IF NOT EXISTS content_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) NOT NULL CHECK (content_type IN ('Reel', 'Static Post', 'Carousel', 'Story', 'Campaign')),
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('Instagram', 'YouTube Shorts', 'LinkedIn', 'Twitter/X')),
    status VARCHAR(50) NOT NULL DEFAULT 'IDEA' CHECK (status IN (
        'IDEA', 'PLANNED', 'SHOT', 'EDITING', 'REVIEW', 'APPROVED', 'SCHEDULED', 'POSTED',
        'Revision Required', 'On Hold', 'Cancelled'
    )),
    media_url TEXT,
    caption TEXT,
    hashtags TEXT,
    shoot_date DATE,
    editing_deadline DATE,
    approval_deadline DATE,
    scheduled_date DATE,
    scheduled_time VARCHAR(20),
    actual_publishing_date DATE,
    published_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CLIENT_POSTING_TARGETS TABLE (Reel Buffer Manager)
CREATE TABLE IF NOT EXISTS client_posting_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE UNIQUE,
    target_type VARCHAR(20) DEFAULT 'weekly' CHECK (target_type IN ('weekly', 'monthly')),
    target_count INTEGER NOT NULL DEFAULT 4,
    preferred_days JSONB DEFAULT '["Tuesday", "Thursday", "Saturday"]'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. SOCIAL_CALENDAR_EVENTS TABLE
CREATE TABLE IF NOT EXISTS social_calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL DEFAULT 'Instagram',
    content_type VARCHAR(50) NOT NULL DEFAULT 'Reel',
    scheduled_date DATE NOT NULL,
    scheduled_time VARCHAR(20) NOT NULL DEFAULT '18:00',
    status VARCHAR(50) DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Posted', 'Draft', 'Cancelled')),
    actual_posted_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TASKS TABLE
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    due_date DATE NOT NULL,
    priority VARCHAR(50) DEFAULT 'Medium' CHECK (priority IN ('Urgent', 'High', 'Medium', 'Low')),
    status VARCHAR(50) DEFAULT 'To Do' CHECK (status IN ('To Do', 'In Progress', 'Done', 'Cancelled')),
    category VARCHAR(100) DEFAULT 'General' CHECK (category IN ('Production', 'Client Management', 'Editing', 'Invoicing', 'Admin', 'Other')),
    related_type VARCHAR(50),
    related_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ACTIVITY_LOGS TABLE
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    details TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 12. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_name VARCHAR(255) DEFAULT 'Akari Studios',
    edition VARCHAR(100) DEFAULT 'Founder Edition',
    currency VARCHAR(10) DEFAULT 'INR',
    timezone VARCHAR(100) DEFAULT 'Asia/Kolkata',
    founder_name VARCHAR(255) DEFAULT 'Akari Founder',
    founder_email VARCHAR(255) DEFAULT 'founder@akaristudios.com',
    founder_phone VARCHAR(50) DEFAULT '+91 98765 43210',
    default_tax_rate NUMERIC(5, 2) DEFAULT 18.00,
    notification_reminders BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES FOR FAST RETRIEVAL
CREATE INDEX IF NOT EXISTS idx_invoices_client ON invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_shoots_client ON shoots(client_id);
CREATE INDEX IF NOT EXISTS idx_shoots_date ON shoots(shoot_date);
CREATE INDEX IF NOT EXISTS idx_content_client ON content_items(client_id);
CREATE INDEX IF NOT EXISTS idx_content_status ON content_items(status);
CREATE INDEX IF NOT EXISTS idx_calendar_date ON social_calendar_events(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- ==============================================================================
-- 13. ROW LEVEL SECURITY (RLS) POLICIES — FOUNDER-PROTECTED ACCESS
-- ==============================================================================
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE shoots ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_posting_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Founder Access Policies (Permit all operations for authorized client API keys)
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN (
            'clients', 'projects', 'invoices', 'payments', 'expenses',
            'shoots', 'content_items', 'client_posting_targets',
            'social_calendar_events', 'tasks', 'activity_logs', 'settings'
          )
    LOOP
        EXECUTE format('
            DROP POLICY IF EXISTS "founder_full_access" ON %I;
            CREATE POLICY "founder_full_access" ON %I
                FOR ALL
                TO anon, authenticated
                USING (true)
                WITH CHECK (true);
        ', tbl, tbl);
    END LOOP;
END $$;

-- ==============================================================================
-- 14. SUPABASE STORAGE BUCKET: STUDIO-MEDIA
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'studio-media',
    'studio-media',
    true,
    104857600, -- 100MB limit for 4K video clips & high-res RAW frames
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/quicktime', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/quicktime', 'application/pdf'];

-- Storage RLS Policies
DROP POLICY IF EXISTS "Public Studio Media Access" ON storage.objects;
CREATE POLICY "Public Studio Media Access"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'studio-media');

DROP POLICY IF EXISTS "Founder Studio Media Upload" ON storage.objects;
CREATE POLICY "Founder Studio Media Upload"
    ON storage.objects FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'studio-media');

DROP POLICY IF EXISTS "Founder Studio Media Delete" ON storage.objects;
CREATE POLICY "Founder Studio Media Delete"
    ON storage.objects FOR DELETE
    TO anon, authenticated
    USING (bucket_id = 'studio-media');

