-- Add OAuth fields to users table
-- Run this script to add support for Google and Facebook OAuth login

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS oauth_provider VARCHAR(50) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS oauth_id VARCHAR(255) DEFAULT NULL;

-- Add index for faster OAuth lookups
CREATE INDEX IF NOT EXISTS idx_oauth_provider_id ON users(oauth_provider, oauth_id);

-- Note: The password field should allow NULL for OAuth users
-- If your current schema requires password to be NOT NULL, run:
-- ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;
