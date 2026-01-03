/*
  # Admin and Content Management System

  1. New Tables
    - `site_content`
      - `id` (uuid, primary key)
      - `section` (text) - Section identifier (e.g., 'hero', 'about', 'services')
      - `key` (text) - Content key (e.g., 'title', 'description', 'image_url')
      - `value` (text) - Content value
      - `type` (text) - Data type (text, image, video, json)
      - `updated_at` (timestamptz)
      - `updated_by` (uuid, references auth.users)
      
    - `admin_users`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text, unique)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on all tables
    - Only authenticated admin users can manage content
    - Public can read site content
    - Admin users table to track authorized admins
    
  3. Functions
    - Helper function to check if user is admin
*/

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create site_content table
CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  key text NOT NULL,
  value text,
  type text DEFAULT 'text' CHECK (type IN ('text', 'image', 'video', 'json')),
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id),
  UNIQUE(section, key)
);

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = user_id AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Policies for admin_users
CREATE POLICY "Admins can view all admin users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can insert admin users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update admin users"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Policies for site_content
CREATE POLICY "Anyone can view site content"
  ON site_content FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can insert site content"
  ON site_content FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update site content"
  ON site_content FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can delete site content"
  ON site_content FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- Update class_schedules policies to use admin check
DROP POLICY IF EXISTS "Authenticated users can insert schedules" ON class_schedules;
DROP POLICY IF EXISTS "Authenticated users can update schedules" ON class_schedules;
DROP POLICY IF EXISTS "Authenticated users can delete schedules" ON class_schedules;

CREATE POLICY "Admins can insert schedules"
  ON class_schedules FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update schedules"
  ON class_schedules FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can delete schedules"
  ON class_schedules FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- Update class_categories policies to use admin check
DROP POLICY IF EXISTS "Authenticated users can insert categories" ON class_categories;
DROP POLICY IF EXISTS "Authenticated users can update categories" ON class_categories;
DROP POLICY IF EXISTS "Authenticated users can delete categories" ON class_categories;

CREATE POLICY "Admins can insert categories"
  ON class_categories FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update categories"
  ON class_categories FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can delete categories"
  ON class_categories FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- Insert default site content
INSERT INTO site_content (section, key, value, type) VALUES
  ('hero', 'title', 'Transform Your Body, Elevate Your Life', 'text'),
  ('hero', 'subtitle', 'Join ABZ Official Fit and discover the power within you', 'text'),
  ('about', 'title', 'About ABZ Official Fit', 'text'),
  ('about', 'description', 'We are dedicated to helping you achieve your fitness goals through personalized training and expert guidance.', 'text'),
  ('services', 'title', 'Our Services & Packages', 'text'),
  ('services', 'description', 'Choose from our range of professional fitness services designed to meet your needs.', 'text')
ON CONFLICT (section, key) DO NOTHING;
