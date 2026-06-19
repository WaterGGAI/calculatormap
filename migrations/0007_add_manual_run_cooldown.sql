-- Add manual run cooldown (milliseconds) so the admin manual-trigger endpoint
-- can't accidentally hit Workers AI quota. Idempotent: column is added once.
ALTER TABLE site_settings ADD COLUMN ai_seo_manual_run_cooldown_ms INTEGER DEFAULT 60000;

UPDATE site_settings
SET ai_seo_manual_run_cooldown_ms = COALESCE(ai_seo_manual_run_cooldown_ms, 60000),
    updated_at = CURRENT_TIMESTAMP;
