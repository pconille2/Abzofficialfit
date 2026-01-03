/*
  # Create YouTube Videos Gallery System

  1. New Tables
    - `youtube_videos`
      - `id` (uuid, primary key)
      - `title` (text) - Video title
      - `description` (text) - Video description
      - `youtube_url` (text) - Full YouTube video URL
      - `youtube_video_id` (text) - YouTube video ID extracted from URL
      - `thumbnail_url` (text) - YouTube thumbnail URL
      - `display_order` (integer) - Order for displaying videos
      - `is_active` (boolean) - Whether video should be displayed
      - `created_at` (timestamptz) - When video was added
      - `updated_at` (timestamptz) - Last update time

  2. Security
    - Enable RLS on `youtube_videos` table
    - Add policy for public read access (anyone can view videos)
    - Add policy for authenticated admins to manage videos
*/

CREATE TABLE IF NOT EXISTS youtube_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  youtube_url text NOT NULL,
  youtube_video_id text NOT NULL,
  thumbnail_url text NOT NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE youtube_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active videos"
  ON youtube_videos
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can view all videos"
  ON youtube_videos
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can insert videos"
  ON youtube_videos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update videos"
  ON youtube_videos
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete videos"
  ON youtube_videos
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE INDEX IF NOT EXISTS idx_youtube_videos_active ON youtube_videos(is_active);
CREATE INDEX IF NOT EXISTS idx_youtube_videos_order ON youtube_videos(display_order);