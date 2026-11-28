-- CivicQuest PostGIS 16 Schema (Team INOVEXA)
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Role Enums
CREATE TYPE user_role_enum AS ENUM ('USER', 'NGO', 'MUNICIPAL', 'HIGHER_UP');
CREATE TYPE complaint_status_enum AS ENUM (
    'SUBMITTED_AI_SCREENED',
    'VERIFIED_BY_NGO',
    'VERIFIED_CLAIMED_BY_NGO',
    'VERIFIED_REPORTED_TO_MUNICIPAL',
    'SOLVED_BY_NGO',
    'SOLVED_BY_MUNICIPAL',
    'ESCALATED_TO_HIGHER_UP',
    'FAKE_REJECTED'
);
CREATE TYPE difficulty_tier_enum AS ENUM ('TIER_1_MINOR', 'TIER_2_MODERATE', 'TIER_3_MAJOR', 'TIER_4_CRITICAL');

-- 1. Citizens / Users (Strictly Anonymized)
CREATE TABLE user_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. NGOs (Geospatial Base Coordinates & Anonymous Reference)
CREATE TABLE ngo_organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    anonymous_code VARCHAR(32) UNIQUE NOT NULL, -- e.g. 'NGO-8F92A1' (User and Municipal only ever see this)
    org_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    service_location GEOMETRY(Point, 4326) NOT NULL,
    operational_radius_meters DOUBLE PRECISION DEFAULT 5000.0,
    credit_points INT DEFAULT 0,
    verified_count INT DEFAULT 0,
    solved_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Municipal Authorities (Wards & Institutional Trust Score)
CREATE TABLE municipal_authorities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ward_number INT NOT NULL UNIQUE,
    ward_name VARCHAR(100) NOT NULL,
    department_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    jurisdiction_boundary GEOMETRY(Polygon, 4326),
    trust_score NUMERIC(5, 2) DEFAULT 75.00 CHECK (trust_score BETWEEN 0 AND 100),
    total_received_count INT DEFAULT 0,
    total_solved_count INT DEFAULT 0,
    escalated_breach_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Civic Complaints (Main Workflow Table)
CREATE TABLE civic_complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_code VARCHAR(32) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES user_accounts(id),
    
    -- Metadata-Extracted Location & Address
    location GEOMETRY(Point, 4326) NOT NULL,
    extracted_address TEXT NOT NULL,
    extracted_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- User Submission
    user_description TEXT NOT NULL,
    user_photo_url TEXT NOT NULL,
    user_photo_exif JSONB,
    
    -- Status & Difficulty
    status complaint_status_enum DEFAULT 'SUBMITTED_AI_SCREENED',
    difficulty difficulty_tier_enum DEFAULT 'TIER_2_MODERATE',
    credit_points_reward INT DEFAULT 75,
    ai_severity_score NUMERIC(3, 2) DEFAULT 5.0,
    
    -- Assigned Nearest NGO
    assigned_ngo_id UUID REFERENCES ngo_organizations(id),
    ngo_verification_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    ngo_verified_at TIMESTAMP WITH TIME ZONE,
    
    -- NGO Ground Verification
    ngo_verification_photo_url TEXT,
    ngo_verification_exif JSONB,
    ngo_actual_description TEXT,
    is_genuine BOOLEAN DEFAULT TRUE,
    
    -- Municipal Workflow
    municipal_id UUID REFERENCES municipal_authorities(id),
    municipal_resolution_deadline TIMESTAMP WITH TIME ZONE,
    municipal_solved_at TIMESTAMP WITH TIME ZONE,
    
    -- Solved Evidence (Closed-Loop)
    solved_photo_url TEXT,
    solved_photo_exif JSONB,
    solved_by_role VARCHAR(20), -- 'NGO' or 'MUNICIPAL'
    solved_remarks TEXT,
    
    -- Escalation
    is_escalated_to_higher_up BOOLEAN DEFAULT FALSE,
    escalated_reason TEXT,
    escalated_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Status Notifications (Dual Closed-Loop Updates to User & NGO)
CREATE TABLE status_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES civic_complaints(id) ON DELETE CASCADE,
    recipient_user_id UUID REFERENCES user_accounts(id),
    recipient_ngo_id UUID REFERENCES ngo_organizations(id),
    event_type VARCHAR(50) NOT NULL, -- 'NGO_VERIFIED', 'REPORTED_TO_MUNICIPAL', 'SOLVED_BY_NGO', 'SOLVED_BY_MUNICIPAL', 'ESCALATED_HIGHER_UP'
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    solved_photo_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. SLA Escalation Logs (Audit Trail for Higher-Ups)
CREATE TABLE sla_escalation_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES civic_complaints(id),
    escalation_stage VARCHAR(30) NOT NULL, -- 'STAGE_1_NGO_TIMEOUT' or 'STAGE_2_MUNICIPAL_TIMEOUT'
    failed_entity_type VARCHAR(20) NOT NULL, -- 'NGO' or 'MUNICIPAL'
    breach_duration_hours INT NOT NULL,
    reason TEXT NOT NULL,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Spatial Indexes (GIST) for High-Speed Nearest-NGO Routing & Radii Filtering
CREATE INDEX idx_complaints_location ON civic_complaints USING GIST(location);
CREATE INDEX idx_ngos_service_location ON ngo_organizations USING GIST(service_location);
CREATE INDEX idx_complaints_status ON civic_complaints(status);
CREATE INDEX idx_complaints_user ON civic_complaints(user_id);
CREATE INDEX idx_complaints_ngo ON civic_complaints(assigned_ngo_id);

-- Pre-seed Demo Entities for Immediate Testing
INSERT INTO user_accounts (id, email, password_hash, full_name, phone_number)
VALUES ('11111111-1111-1111-1111-111111111111', 'citizen@inovexa.org', '$2a$10$vI8aWBnW3fID.ZQ4/ZO1e.eGgpdeQwvNOv0YIO5KqEwB8rX0yU1nK', 'Citizen Aarav', '+919876543210')
ON CONFLICT (email) DO NOTHING;

INSERT INTO ngo_organizations (id, anonymous_code, org_name, email, password_hash, service_location, operational_radius_meters, credit_points)
VALUES ('22222222-2222-2222-2222-222222222222', 'NGO-7A41B9', 'GreenCity Civic Foundation', 'ngo@inovexa.org', '$2a$10$vI8aWBnW3fID.ZQ4/ZO1e.eGgpdeQwvNOv0YIO5KqEwB8rX0yU1nK', ST_SetSRID(ST_MakePoint(77.6412, 12.9716), 4326), 7500.0, 320)
ON CONFLICT (email) DO NOTHING;

INSERT INTO municipal_authorities (id, ward_number, ward_name, department_name, email, password_hash, trust_score)
VALUES ('33333333-3333-3333-3333-333333333333', 101, 'Indiranagar Central', 'BBMP Roads & Public Works', 'municipal@inovexa.org', '$2a$10$vI8aWBnW3fID.ZQ4/ZO1e.eGgpdeQwvNOv0YIO5KqEwB8rX0yU1nK', 84.50)
ON CONFLICT (email) DO NOTHING;
