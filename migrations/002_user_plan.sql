-- Freemium: plan column on users
-- Run against Cloudflare D1 (kirillovec-ai-studio)

ALTER TABLE users ADD COLUMN plan TEXT NOT NULL DEFAULT 'free';
-- allowed values: free | pro

ALTER TABLE users ADD COLUMN plan_until TEXT;
-- ISO timestamp when pro expires; NULL = no expiry / lifetime for manual grants
