BEGIN;

-- User-related enums
CREATE TYPE user_role AS ENUM ('user', 'team_lead', 'admin');
CREATE TYPE user_status AS ENUM ('pending', 'active', 'inactive', 'banned');

-- Task-related enums
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'in_review', 'done', 'cancelled');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- Notification enum
CREATE TYPE notification_type AS ENUM (
  'task_assigned',
  'task_updated',
  'task_status_changed',
  'task_due_reminder',
  'task_overdue',
  'comment_added',
  'system'
);

COMMIT;
