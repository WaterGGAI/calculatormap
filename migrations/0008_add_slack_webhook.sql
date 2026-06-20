-- Add Slack webhook URL to site_settings so the admin can configure a
-- failure alert channel for the AI SEO automation. Idempotent.
ALTER TABLE site_settings ADD COLUMN ai_seo_slack_webhook_url TEXT;

UPDATE site_settings
SET updated_at = CURRENT_TIMESTAMP
WHERE id = 1;
