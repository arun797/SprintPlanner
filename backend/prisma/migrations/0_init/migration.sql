
BEGIN;

CREATE SCHEMA IF NOT EXISTS public;

-- ==========================================
-- 1. USERS TABLE
-- ==========================================

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_color VARCHAR(30),
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 2. PROJECTS TABLE
-- ==========================================

CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    key VARCHAR(5) NOT NULL UNIQUE,
    description TEXT,
    owner_id BIGINT NOT NULL,
    next_issue_number INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT projects_owner_id_fkey
    FOREIGN KEY (owner_id)
    REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT projects_key_check
    CHECK (key ~ '^[A-Z]{2,5}$')
);

-- ==========================================
-- 3. PROJECT MEMBERS TABLE
-- ==========================================

CREATE TABLE project_members (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'MEMBER',
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT project_members_project_id_fkey
    FOREIGN KEY (project_id)
    REFERENCES projects(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT project_members_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT project_members_project_id_user_id_key
    UNIQUE (project_id, user_id),

    CONSTRAINT project_members_role_check
    CHECK (role IN ('ADMIN', 'MEMBER'))
);

-- ==========================================
-- 4. SPRINTS TABLE
-- ==========================================

CREATE TABLE sprints (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    goal TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    state VARCHAR(20) NOT NULL DEFAULT 'PLANNED',
    completed_at TIMESTAMP(6),
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT sprints_project_id_fkey
    FOREIGN KEY (project_id)
    REFERENCES projects(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT sprints_state_check
    CHECK (state IN ('PLANNED', 'ACTIVE', 'COMPLETED')),

    CONSTRAINT sprints_date_check
    CHECK (end_date > start_date)
);

-- ==========================================
-- 5. ISSUES TABLE
-- ==========================================

CREATE TABLE issues (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL,
    sprint_id BIGINT,
    number INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'TODO',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    story_points INTEGER,
    assignee_id BIGINT,
    reporter_id BIGINT NOT NULL,
    backlog_order INTEGER DEFAULT 0,
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT issues_project_id_fkey
    FOREIGN KEY (project_id)
    REFERENCES projects(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT issues_sprint_id_fkey
    FOREIGN KEY (sprint_id)
    REFERENCES sprints(id)
    ON DELETE SET NULL ON UPDATE NO ACTION,

    CONSTRAINT issues_assignee_id_fkey
    FOREIGN KEY (assignee_id)
    REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE NO ACTION,

    CONSTRAINT issues_reporter_id_fkey
    FOREIGN KEY (reporter_id)
    REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT issues_project_id_number_key
    UNIQUE (project_id, number),

    CONSTRAINT issues_type_check
    CHECK (type IN ('STORY', 'TASK', 'BUG')),

    CONSTRAINT issues_status_check
    CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),

    CONSTRAINT issues_priority_check
    CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),

    CONSTRAINT issues_story_points_check
    CHECK (story_points IN (1, 2, 3, 5, 8, 13))
);

-- ==========================================
-- 6. COMMENTS TABLE
-- ==========================================

CREATE TABLE comments (
    id BIGSERIAL PRIMARY KEY,
    issue_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT comments_issue_id_fkey
    FOREIGN KEY (issue_id)
    REFERENCES issues(id)
    ON DELETE CASCADE ON UPDATE NO ACTION,

    CONSTRAINT comments_author_id_fkey
    FOREIGN KEY (author_id)
    REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE NO ACTION
);

-- ==========================================
-- 7. SPRINT REPORTS TABLE
-- ==========================================

CREATE TABLE sprint_reports (
    id BIGSERIAL PRIMARY KEY,
    sprint_id BIGINT NOT NULL UNIQUE,
    total_issues INTEGER NOT NULL,
    completed_issues INTEGER NOT NULL,
    incomplete_issues INTEGER NOT NULL,
    planned_story_points INTEGER NOT NULL,
    completed_story_points INTEGER NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT sprint_reports_sprint_id_fkey
    FOREIGN KEY (sprint_id)
    REFERENCES sprints(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX idx_comments_issue
ON comments(issue_id);

CREATE INDEX idx_issues_assignee
ON issues(assignee_id);

CREATE INDEX idx_issues_project
ON issues(project_id);

CREATE INDEX idx_issues_sprint
ON issues(sprint_id);

CREATE INDEX idx_project_members_user
ON project_members(user_id);

-- ==========================================
-- ONLY ONE ACTIVE SPRINT PER PROJECT
-- ==========================================

CREATE UNIQUE INDEX one_active_sprint
ON sprints(project_id)
WHERE state = 'ACTIVE';

COMMIT;
