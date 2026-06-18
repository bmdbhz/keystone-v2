# Keystone v2 - Setup Guide

## Phase 1: Authentication + Projects + Logbook

### Prerequisites
- Node.js (optional, for later build tools)
- Supabase account (free tier)

---

## Supabase Setup (Required)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up / log in
3. Click "New Project"
4. Name: `keystone-v2`
5. Database password: (save this)
6. Region: Choose closest to you
7. Click "Create new project" (takes ~2 minutes)

### 2. Get Your Credentials
Once created:
1. Go to **Settings > API**
2. Copy your **Project URL** (VITE_SUPABASE_URL)
3. Copy **anon public** key (VITE_SUPABASE_ANON_KEY)
4. Create `.env.local` file in project root:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

### 3. Create Database Tables
Go to **Supabase > SQL Editor** and run this script:

```sql
-- Users (handled by Supabase Auth, but we'll create a public profile table)
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT,
  email TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Projects
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT CHECK (status IN ('draft', 'in_progress', 'stood_down', 'completed')) DEFAULT 'draft',
  client_name TEXT,
  location TEXT,
  season TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Project Details
CREATE TABLE public.project_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES public.projects(id) ON DELETE CASCADE,
  scope_of_work TEXT,
  contract_terms JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Daily Logs
CREATE TABLE public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  status TEXT CHECK (status IN ('draft', 'submitted')) DEFAULT 'draft',
  weather TEXT,
  summary TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, log_date)
);

-- Daily Log - People
CREATE TABLE public.daily_log_people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  person_name TEXT NOT NULL,
  hours DECIMAL(10, 2),
  role TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily Log - Tools & Machinery
CREATE TABLE public.daily_log_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  hours DECIMAL(10, 2),
  stood_down BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily Log - Delays
CREATE TABLE public.daily_log_delays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  hours DECIMAL(10, 2),
  description TEXT,
  claimable BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily Log - Activities
CREATE TABLE public.daily_log_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily Log - Photos
CREATE TABLE public.daily_log_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  file_path TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_log_people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_log_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_log_delays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_log_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_log_photos ENABLE ROW LEVEL SECURITY;

-- RLS Policies (users can only see their own data)
CREATE POLICY "Users can view own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own projects" ON public.projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own project details" ON public.project_details FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));
CREATE POLICY "Users can insert project details" ON public.project_details FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));
CREATE POLICY "Users can update project details" ON public.project_details FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));

-- Daily logs RLS (similar pattern)
CREATE POLICY "Users can view own daily logs" ON public.daily_logs FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));
CREATE POLICY "Users can create daily logs" ON public.daily_logs FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));
CREATE POLICY "Users can update daily logs" ON public.daily_logs FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));

-- Daily log children (people, tools, delays, activities, photos)
CREATE POLICY "Users can view own daily log people" ON public.daily_log_people FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can insert daily log people" ON public.daily_log_people FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

-- Apply same policy pattern to daily_log_tools, daily_log_delays, daily_log_activities, daily_log_photos
CREATE POLICY "Users can view own daily log tools" ON public.daily_log_tools FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can insert daily log tools" ON public.daily_log_tools FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can view own daily log delays" ON public.daily_log_delays FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can insert daily log delays" ON public.daily_log_delays FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can view own daily log activities" ON public.daily_log_activities FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can insert daily log activities" ON public.daily_log_activities FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can view own daily log photos" ON public.daily_log_photos FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));

CREATE POLICY "Users can insert daily log photos" ON public.daily_log_photos FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.daily_logs dl 
    JOIN public.projects p ON dl.project_id = p.id 
    WHERE dl.id = daily_log_id AND p.user_id = auth.uid()));
```

### 4. Enable Supabase Auth
1. Go to **Supabase > Authentication > Providers**
2. Enable "Email" (it's on by default)
3. Go to **URL Configuration**
4. Add your app URL (for testing, use `http://localhost:3000`)

---

## Running the App Locally

1. **Open `public/index.html` in your browser** (simplest for vanilla JS)
   - Or use a simple HTTP server:
   ```bash
   cd keystone-v2
   python -m http.server 3000
   ```

2. **Sign up / Log in** to create your account

3. **Test the flow:** Create project → Add daily log

---

## File Structure Overview

```
keystone-v2/
├── public/
│   └── index.html          # Main app entry
├── src/
│   ├── index.js            # App controller
│   ├── app.js              # App state & routing
│   ├── styles/
│   │   ├── theme.css       # Blue theme + dark mode
│   │   ├── layout.css      # Layout & spacing
│   │   └── components.css  # Component styles
│   ├── modules/
│   │   ├── auth/           # Authentication
│   │   ├── projects/       # Project management
│   │   └── logbook/        # Calendar + Daily logs
│   └── shared/
│       ├── api.js          # Supabase API calls
│       ├── utils.js        # Helpers
│       └── components/     # Reusable UI
├── .env.example
├── SETUP.md                # This file
└── README.md
```

---

## Next: Building Phase 1

After setup, the app will include:
- ✅ Login/Signup
- ✅ Project creation & management
- ✅ Calendar view
- ✅ Daily log entry (weather, people, tools, delays, activities, photos)
- ✅ Dark mode + Blue theme

**Start: Complete Supabase setup, then we'll build the app!**
