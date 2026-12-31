-- NakshaAI PostgreSQL Schema
-- Requires PostgreSQL 13+ (gen_random_uuid())

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL DEFAULT 'Untitled House Project',
  location_scheme VARCHAR(255) DEFAULT 'Peshawar (PDA)',
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Requirements
CREATE TABLE IF NOT EXISTS requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  plot_width NUMERIC(8, 2) NOT NULL,
  plot_length NUMERIC(8, 2) NOT NULL,
  plot_size NUMERIC(8, 2) NOT NULL,
  plot_unit VARCHAR(32) NOT NULL DEFAULT 'marla',
  marla_sqft NUMERIC(8, 2) NOT NULL DEFAULT 272,
  bedrooms INTEGER NOT NULL DEFAULT 2,
  bathrooms INTEGER NOT NULL DEFAULT 2,
  kitchen BOOLEAN NOT NULL DEFAULT TRUE,
  living_room BOOLEAN NOT NULL DEFAULT TRUE,
  drawing_room BOOLEAN NOT NULL DEFAULT TRUE,
  dining_room BOOLEAN NOT NULL DEFAULT FALSE,
  store_room BOOLEAN NOT NULL DEFAULT FALSE,
  wants_gallery BOOLEAN NOT NULL DEFAULT TRUE,
  wants_garden BOOLEAN NOT NULL DEFAULT FALSE,
  parking VARCHAR(64) NOT NULL DEFAULT 'car_porch',
  setbacks JSONB NOT NULL DEFAULT '{}'::jsonb,
  desired_room_dimensions JSONB NOT NULL DEFAULT '{}'::jsonb,
  room_size_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  other_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_requirements_project UNIQUE (project_id)
);

-- 3. Plans
CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  requirement_id UUID REFERENCES requirements(id) ON DELETE SET NULL,
  candidate_index INTEGER NOT NULL DEFAULT 1,
  rank_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  feasibility_status VARCHAR(32) NOT NULL DEFAULT 'feasible'
    CHECK (feasibility_status IN ('feasible', 'needs_improvement', 'infeasible')),
  covered_area_sqft NUMERIC(10, 2) NOT NULL DEFAULT 0,
  usable_area_sqft NUMERIC(10, 2) NOT NULL DEFAULT 0,
  plot_area_sqft NUMERIC(10, 2) NOT NULL DEFAULT 0,
  floor_plan_data JSONB NOT NULL,
  validation_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Plan Revisions
CREATE TABLE IF NOT EXISTS plan_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  action_type VARCHAR(64) NOT NULL,
  action_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  previous_floor_plan_data JSONB NOT NULL,
  new_floor_plan_data JSONB NOT NULL,
  validation_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  change_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Feedback
CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL DEFAULT '',
  category VARCHAR(64) NOT NULL DEFAULT 'general',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_requirements_project_id ON requirements(project_id);
CREATE INDEX IF NOT EXISTS idx_plans_project_id ON plans(project_id);
CREATE INDEX IF NOT EXISTS idx_plans_rank_score ON plans(project_id, rank_score DESC);
CREATE INDEX IF NOT EXISTS idx_plans_feasibility ON plans(feasibility_status);
CREATE INDEX IF NOT EXISTS idx_revisions_plan_id ON plan_revisions(plan_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_plan_id ON feedback(plan_id);
CREATE INDEX IF NOT EXISTS idx_feedback_project_id ON feedback(project_id);
