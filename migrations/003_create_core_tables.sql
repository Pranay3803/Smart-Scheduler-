BEGIN;

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  status user_status NOT NULL DEFAULT 'pending',
  auth_method VARCHAR(50) NOT NULL DEFAULT 'email',
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT chk_email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT chk_name_length CHECK (LENGTH(first_name) >= 2 AND LENGTH(first_name) <= 255 AND LENGTH(last_name) >= 2 AND LENGTH(last_name) <= 255),
  CONSTRAINT chk_auth_method CHECK (auth_method IN ('email', 'google', 'github', 'microsoft'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  avatar_url TEXT,
  bio TEXT,
  phone_number VARCHAR(20),
  department VARCHAR(255),
  manager_id UUID REFERENCES users(id) ON DELETE SET NULL,
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_manager_id ON profiles(manager_id);

-- Tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'todo',
  priority task_priority NOT NULL DEFAULT 'medium',
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  creator_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  due_date DATE,
  due_reminder_sent BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT chk_title_length CHECK (LENGTH(title) >= 3 AND LENGTH(title) <= 255),
  CONSTRAINT chk_description_length CHECK (LENGTH(description) <= 10000),
  CONSTRAINT chk_completed_at CHECK (
    (status = 'done' AND completed_at IS NOT NULL) OR
    (status != 'done' AND completed_at IS NULL)
  ),
  CONSTRAINT chk_deleted_consistency CHECK (
    (deleted_at IS NOT NULL AND deleted_by IS NOT NULL) OR
    (deleted_at IS NULL AND deleted_by IS NULL)
  )
);

CREATE INDEX idx_tasks_assignee_status ON tasks(assignee_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_assignee_due_date ON tasks(assignee_id, due_date ASC) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_active ON tasks(assignee_id, priority, created_at DESC) WHERE deleted_at IS NULL AND status NOT IN ('done', 'cancelled');
CREATE INDEX idx_tasks_search_vector ON tasks USING GIN(search_vector);
CREATE INDEX idx_tasks_due_reminder ON tasks(due_date, due_reminder_sent) WHERE deleted_at IS NULL AND status NOT IN ('done', 'cancelled') AND due_date IS NOT NULL AND due_reminder_sent = FALSE;
CREATE INDEX idx_tasks_creator_id ON tasks(creator_id);
CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);

-- Comments table
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  body TEXT NOT NULL,
  edited_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT chk_body_length CHECK (LENGTH(body) >= 1 AND LENGTH(body) <= 2000),
  CONSTRAINT chk_edited_consistency CHECK (
    (edited_at IS NOT NULL) OR
    (edited_at IS NULL)
  ),
  CONSTRAINT chk_comment_deleted_consistency CHECK (
    (deleted_at IS NOT NULL AND deleted_by IS NOT NULL) OR
    (deleted_at IS NULL AND deleted_by IS NULL)
  )
);

CREATE INDEX idx_comments_task_id ON comments(task_id);
CREATE INDEX idx_comments_author_id ON comments(author_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);
    AND status NOT IN ('done', 'cancelled')
    AND due_date IS NOT NULL
    AND due_reminder_sent = FALSE;

CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_task_id ON comments(task_id);

COMMIT;
