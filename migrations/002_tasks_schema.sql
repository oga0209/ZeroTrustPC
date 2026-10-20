-- ZeroTrustPC Task Core Schema
-- Phase 3: Task Core & Basic CRUD

-- 1. Task Statuses (Enum-like)
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'review', 'done', 'archived');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- 2. Tasks Table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL, -- Nullable for personal tasks
    creator_id VARCHAR(255) NOT NULL REFERENCES users(id),
    assignee_id VARCHAR(255) REFERENCES users(id),
    parent_task_id UUID REFERENCES tasks(id) ON DELETE SET NULL, -- For sub-tasks

    title VARCHAR(255) NOT NULL,
    description TEXT,
    status task_status NOT NULL DEFAULT 'todo',
    priority task_priority NOT NULL DEFAULT 'medium',

    due_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,

    -- For Fractional Indexing (Ordering)
    position VARCHAR(255) NOT NULL DEFAULT 'a0',

    CONSTRAINT fk_task_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

-- 3. Tags Table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) NOT NULL, -- Hex code
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (workspace_id, name)
);

-- 4. Task-Tag Relationship (Many-to-Many)
CREATE TABLE task_tags (
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);

-- Indexing for Phase 4 (Unified View)
CREATE INDEX idx_tasks_unified ON tasks (assignee_id, status, due_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_workspace_project ON tasks (workspace_id, project_id);
CREATE INDEX idx_tasks_parent ON tasks (parent_task_id);
