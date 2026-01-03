/*
  # Add YouTube Channel Sync Support

  1. New Tables
    - `youtube_channel_settings`
      - `id` (uuid, primary key)
      - `channel_url` (text) - YouTube channel URL
      - `channel_id` (text) - Extracted YouTube channel ID
      - `auto_sync` (boolean) - Whether to automatically sync new videos
      - `last_synced_at` (timestamptz) - Last time videos were synced
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Changes to `youtube_videos`
    - Add `synced_from_channel` (boolean) - Indicates if video was auto-synced from channel
    - Add `published_at` (timestamptz) - YouTube publish date

  3. Security
    - Enable RLS on `youtube_channel_settings` table
    - Add policies for authenticated admin users
*/

-- Create youtube_channel_settings table
CREATE TABLE IF NOT EXISTS youtube_channel_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_url text NOT NULL,
  channel_id text,
  auto_sync boolean DEFAULT true,
  last_synced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add columns to youtube_videos if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'youtube_videos' AND column_name = 'synced_from_channel'
  ) THEN
    ALTER TABLE youtube_videos ADD COLUMN synced_from_channel boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'youtube_videos' AND column_name = 'published_at'
  ) THEN
    ALTER TABLE youtube_videos ADD COLUMN published_at timestamptz;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE youtube_channel_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate
DO $$
BEGIN
  DROP POLICY IF EXISTS "Admins can view channel settings" ON youtube_channel_settings;
  DROP POLICY IF EXISTS "Admins can insert channel settings" ON youtube_channel_settings;
  DROP POLICY IF EXISTS "Admins can update channel settings" ON youtube_channel_settings;
  DROP POLICY IF EXISTS "Admins can delete channel settings" ON youtube_channel_settings;
END $$;

-- Policies for youtube_channel_settings
CREATE POLICY "Admins can view channel settings"
  ON youtube_channel_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can insert channel settings"
  ON youtube_channel_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update channel settings"
  ON youtube_channel_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete channel settings"
  ON youtube_channel_settings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
      AND admin_users.is_active = true
    )
  );