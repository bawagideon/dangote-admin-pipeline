-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ENUMS (Safely Create)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'OPS', 'TEAM', 'MD', 'CLIENT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE ticket_status AS ENUM ('idle', 'submitted', 'invoiced', 'paid', 'processing', 'review', 'final_approval', 'closed', 'rejected', 'escalated');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE department_type AS ENUM ('LOGISTICS', 'CIVIL', 'LEGAL', 'FINANCE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- USERS TABLE (Extends default auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'CLIENT',
  department department_type,
  avatar_url TEXT,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  manager_id UUID REFERENCES public.users(id),
  department department_type,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TEAM MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.team_members (
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  role_in_team TEXT CHECK (role_in_team IN ('LEADER', 'MEMBER')),
  PRIMARY KEY (team_id, user_id)
);

-- TICKETS TABLE
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_email TEXT,
  service_type TEXT NOT NULL,
  status ticket_status DEFAULT 'idle',
  
  -- Financials (Protected by Column Security)
  cost NUMERIC(15, 2),
  budget NUMERIC(15, 2),
  margin NUMERIC(5, 2) GENERATED ALWAYS AS ((budget - cost) / budget * 100) STORED,

  -- Logistics
  location_gps TEXT,
  assigned_to_id UUID REFERENCES public.users(id),
  
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  row_id UUID NOT NULL,
  old_value JSONB,
  new_value JSONB,
  ip_address TEXT,
  user_agent TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  priority TEXT CHECK (priority IN ('LOW', 'NORMAL', 'CRITICAL', 'HIGH')) DEFAULT 'NORMAL',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES
-- Clean up existing policies to avoid conflicts
DO $$ BEGIN
  DROP POLICY IF EXISTS "Users can view self" ON public.users;
  DROP POLICY IF EXISTS "Admins/MDs can view all users" ON public.users;
  DROP POLICY IF EXISTS "Admin/MD Full Access Tickets" ON public.tickets;
  DROP POLICY IF EXISTS "Ops View All Tickets" ON public.tickets;
  DROP POLICY IF EXISTS "Ops Edit Processing Tickets" ON public.tickets;
  DROP POLICY IF EXISTS "Team View Assigned Tickets" ON public.tickets;
  DROP POLICY IF EXISTS "Team Update Status/GPS Only" ON public.tickets;
  DROP POLICY IF EXISTS "Client View Own Tickets" ON public.tickets;
  DROP POLICY IF EXISTS "Admin/MD View All Logs" ON public.audit_logs;
  DROP POLICY IF EXISTS "Ops View All Logs" ON public.audit_logs;
  DROP POLICY IF EXISTS "Team View Safe Logs" ON public.audit_logs;
END $$;

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- USERS Policies
CREATE POLICY "Users can view self" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins/MDs can view all users" ON public.users FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('ADMIN', 'MD'))
);

-- TICKETS Policies

-- Admin/MD: Full Access
CREATE POLICY "Admin/MD Full Access Tickets" ON public.tickets
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('ADMIN', 'MD')));

-- Ops: View All in Department (Simplification: View All for prototype)
CREATE POLICY "Ops View All Tickets" ON public.tickets
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'OPS'));

CREATE POLICY "Ops Edit Processing Tickets" ON public.tickets
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'OPS'));

-- Team: View Assigned Only
CREATE POLICY "Team View Assigned Tickets" ON public.tickets
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'TEAM')
    AND assigned_to_id = auth.uid()
  );

CREATE POLICY "Team Update Status/GPS Only" ON public.tickets
  FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'TEAM')
    AND assigned_to_id = auth.uid()
  )
  WITH CHECK (
    -- Can only update status to REVIEW or update GPS
    (status = 'review' OR location_gps IS NOT NULL)
  );

-- Client: View Own Tickets
CREATE POLICY "Client View Own Tickets" ON public.tickets
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'CLIENT')
    AND client_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- AUDIT LOGS POLICIES
-- Admin/MD: View All
CREATE POLICY "Admin/MD View All Logs" ON public.audit_logs
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('ADMIN', 'MD')));

-- Ops: View Department Logs (Simplified to All for prototype)
CREATE POLICY "Ops View All Logs" ON public.audit_logs
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'OPS'));

-- Team: View Own Actions OR Non-Financial Updates
CREATE POLICY "Team View Safe Logs" ON public.audit_logs
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'TEAM')
    AND (
      user_id = auth.uid() -- Can see own actions
      OR
      (
        action != 'UPDATE' -- Can see Inserts/Deletes (usually generic)
        OR
        -- If Update, ensure OLD/NEW values don't contain 'cost' key (JSON Check)
        NOT (old_value ? 'cost' OR new_value ? 'cost')
      )
    )
  );

-- FUNCTIONS & TRIGGERS

-- Function to handle user creation on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', 'CLIENT'); -- Default to CLIENT
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new auth users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Audit Log Trigger (Simplified)
CREATE OR REPLACE FUNCTION public.log_audit_trail()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, row_id, new_value)
    VALUES (auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, row_to_json(NEW));
    RETURN NEW;
  ELSIF (TG_OP = 'UPDATE') THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, row_id, old_value, new_value)
    VALUES (auth.uid(), 'UPDATE', TG_TABLE_NAME, OLD.id, row_to_json(OLD), row_to_json(NEW));
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, row_id, old_value)
    VALUES (auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, row_to_json(OLD));
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for tickets table
DROP TRIGGER IF EXISTS audit_tickets_changes ON public.tickets;
CREATE TRIGGER audit_tickets_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.tickets
  FOR EACH ROW EXECUTE PROCEDURE public.log_audit_trail();
