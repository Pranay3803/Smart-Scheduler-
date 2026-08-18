BEGIN;

-- Extension for pg_cron
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- =============================================
-- FUNCTIONS
-- =============================================

-- update_updated_at_column function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- create_profile_on_user_insert function
CREATE OR REPLACE FUNCTION create_profile_on_user_insert()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- tasks_search_vector_update function
CREATE OR REPLACE FUNCTION tasks_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- handle_task_completion function
CREATE OR REPLACE FUNCTION handle_task_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'done' AND OLD.status != 'done' THEN
    NEW.completed_at = CURRENT_TIMESTAMP;
  ELSIF NEW.status != 'done' AND OLD.status = 'done' THEN
    NEW.completed_at = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- cleanup_old_notifications function
CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS void AS $$
BEGIN
  DELETE FROM notifications
  WHERE is_read = TRUE 
  AND created_at < CURRENT_TIMESTAMP - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- cleanup_expired_sessions function
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM sessions
  WHERE expires_at < CURRENT_TIMESTAMP
  OR (is_active = FALSE AND last_activity_at < CURRENT_TIMESTAMP - INTERVAL '7 days');
END;
$$ LANGUAGE plpgsql;

-- cleanup_expired_password_reset_tokens function
CREATE OR REPLACE FUNCTION cleanup_expired_password_reset_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM password_reset_tokens
  WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- cleanup_expired_email_verification_tokens function
CREATE OR REPLACE FUNCTION cleanup_expired_email_verification_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM email_verification_tokens
  WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- TRIGGERS
-- =============================================

-- update_updated_at trigger on users
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on profiles
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on tasks
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on comments
DROP TRIGGER IF EXISTS update_comments_updated_at ON comments;
CREATE TRIGGER update_comments_updated_at
BEFORE UPDATE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on fcm_tokens
DROP TRIGGER IF EXISTS update_fcm_tokens_updated_at ON fcm_tokens;
CREATE TRIGGER update_fcm_tokens_updated_at
BEFORE UPDATE ON fcm_tokens
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on sessions
DROP TRIGGER IF EXISTS update_sessions_updated_at ON sessions;
CREATE TRIGGER update_sessions_updated_at
BEFORE UPDATE ON sessions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- update_updated_at trigger on notifications
DROP TRIGGER IF EXISTS update_notifications_updated_at ON notifications;
CREATE TRIGGER update_notifications_updated_at
BEFORE UPDATE ON notifications
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- create_profile_on_user_insert trigger
DROP TRIGGER IF EXISTS create_profile_on_user_insert_trigger ON users;
CREATE TRIGGER create_profile_on_user_insert_trigger
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION create_profile_on_user_insert();

-- tasks_search_vector_update trigger
DROP TRIGGER IF EXISTS tasks_search_vector_update_trigger ON tasks;
CREATE TRIGGER tasks_search_vector_update_trigger
BEFORE INSERT OR UPDATE OF title, description ON tasks
FOR EACH ROW
EXECUTE FUNCTION tasks_search_vector_update();

-- handle_task_completion trigger
DROP TRIGGER IF EXISTS handle_task_completion_trigger ON tasks;
CREATE TRIGGER handle_task_completion_trigger
BEFORE UPDATE OF status ON tasks
FOR EACH ROW
EXECUTE FUNCTION handle_task_completion();

-- =============================================
-- SCHEDULED JOBS (pg_cron)
-- =============================================

-- Schedule cleanup of old notifications - Daily at 2:00 AM
SELECT cron.schedule(
  'cleanup_old_notifications',
  '0 2 * * *',
  'SELECT cleanup_old_notifications();'
);

-- Schedule cleanup of expired sessions - Every hour
SELECT cron.schedule(
  'cleanup_expired_sessions',
  '0 * * * *',
  'SELECT cleanup_expired_sessions();'
);

-- Schedule cleanup of expired password reset tokens - Daily at 3:00 AM
SELECT cron.schedule(
  'cleanup_expired_password_reset_tokens',
  '0 3 * * *',
  'SELECT cleanup_expired_password_reset_tokens();'
);

-- Schedule cleanup of expired email verification tokens - Daily at 3:00 AM
SELECT cron.schedule(
  'cleanup_expired_email_verification_tokens',
  '0 3 * * *',
  'SELECT cleanup_expired_email_verification_tokens();'
);
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM sessions
  WHERE expires_at < NOW()
    OR is_active = FALSE;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cleanup_expired_password_reset_tokens()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM password_reset_tokens
  WHERE expires_at < NOW()
    OR used_at IS NOT NULL;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cleanup_expired_email_verification_tokens()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM email_verification_tokens
  WHERE expires_at < NOW()
    OR used_at IS NOT NULL;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

SELECT cron.schedule(
  'taskflow_cleanup_old_notifications',
  '0 2 * * *',
  $$SELECT cleanup_old_notifications();$$
);

SELECT cron.schedule(
  'taskflow_cleanup_expired_sessions',
  '0 * * * *',
  $$SELECT cleanup_expired_sessions();$$
);

SELECT cron.schedule(
  'taskflow_cleanup_expired_password_reset_tokens',
  '0 3 * * *',
  $$SELECT cleanup_expired_password_reset_tokens();$$
);

SELECT cron.schedule(
  'taskflow_cleanup_expired_email_verification_tokens',
  '0 3 * * *',
  $$SELECT cleanup_expired_email_verification_tokens();$$
);

COMMIT;
