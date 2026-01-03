/*
  # Create Services and Packages Management System

  1. New Tables
    - `training_services`
      - `id` (uuid, primary key)
      - `title` (text) - Service name
      - `icon` (text) - Icon identifier (lucide icon name)
      - `price` (integer) - Price in cents
      - `duration_unit` (text) - 'session' or 'month'
      - `description` (text) - Service description
      - `features` (jsonb) - Array of feature strings
      - `image_url` (text) - Service image
      - `display_order` (integer) - Sort order
      - `is_active` (boolean) - Active status
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `training_packages`
      - `id` (uuid, primary key)
      - `name` (text) - Package name
      - `price` (integer) - Price in cents
      - `savings_text` (text) - Display text for savings
      - `description` (text) - Package description
      - `sessions` (integer) - Number of sessions
      - `features` (jsonb) - Array of feature strings
      - `is_popular` (boolean) - Popular badge
      - `display_order` (integer) - Sort order
      - `is_active` (boolean) - Active status
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated admin users to manage
*/

-- Create training_services table
CREATE TABLE IF NOT EXISTS training_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  icon text NOT NULL DEFAULT 'Dumbbell',
  price integer NOT NULL,
  duration_unit text NOT NULL DEFAULT 'session',
  description text NOT NULL DEFAULT '',
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create training_packages table
CREATE TABLE IF NOT EXISTS training_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price integer NOT NULL,
  savings_text text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sessions integer NOT NULL DEFAULT 1,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_popular boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE training_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_packages ENABLE ROW LEVEL SECURITY;

-- Public can read active services and packages
CREATE POLICY "Anyone can view active services"
  ON training_services FOR SELECT
  USING (is_active = true);

CREATE POLICY "Anyone can view active packages"
  ON training_packages FOR SELECT
  USING (is_active = true);

-- Admins can view all services and packages
CREATE POLICY "Admins can view all services"
  ON training_services FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can view all packages"
  ON training_packages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Admins can insert services and packages
CREATE POLICY "Admins can insert services"
  ON training_services FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can insert packages"
  ON training_packages FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Admins can update services and packages
CREATE POLICY "Admins can update services"
  ON training_services FOR UPDATE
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

CREATE POLICY "Admins can update packages"
  ON training_packages FOR UPDATE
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

-- Admins can delete services and packages
CREATE POLICY "Admins can delete services"
  ON training_services FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete packages"
  ON training_packages FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Insert default services
INSERT INTO training_services (title, icon, price, duration_unit, description, features, image_url, display_order) VALUES
  ('1-on-1 Personal Training', 'Dumbbell', 10000, 'session', 'Personalized training sessions tailored specifically to your goals, fitness level, and schedule.', '["Customized workout programs", "Form correction and technique guidance", "Progress tracking and adjustments", "Flexible scheduling", "Individual attention throughout"]'::jsonb, 'https://images.pexels.com/photos/3768593/pexels-photo-3768593.jpeg?auto=compress&cs=tinysrgb&w=800', 1),
  ('Boxing Training', 'Trophy', 9000, 'session', 'Master boxing fundamentals and advanced techniques while building explosive power, speed, and conditioning.', '["Technical boxing instruction", "Speed and power development", "Footwork and defensive skills", "Conditioning and endurance", "Competition preparation (optional)"]'::jsonb, 'https://images.pexels.com/photos/4761663/pexels-photo-4761663.jpeg?auto=compress&cs=tinysrgb&w=800', 2),
  ('Athletic Conditioning', 'Target', 11000, 'session', 'Sport-specific training to enhance performance with focus on speed, agility, and power development.', '["Football conditioning programs", "Speed and agility training", "Sport-specific movements", "Performance testing and metrics", "Injury prevention strategies"]'::jsonb, 'https://images.pexels.com/photos/7289316/pexels-photo-7289316.jpeg?auto=compress&cs=tinysrgb&w=800', 3),
  ('Weight Loss Coaching', 'Zap', 25000, 'month', 'Comprehensive weight loss programs combining effective training, nutrition guidance, and accountability.', '["Weekly training sessions", "Custom meal planning", "Daily check-ins and support", "Progress tracking", "Sustainable lifestyle changes"]'::jsonb, 'https://images.pexels.com/photos/1640770/pexels-photo-1640770.jpeg?auto=compress&cs=tinysrgb&w=800', 4),
  ('Strength Training', 'Dumbbell', 9500, 'session', 'Build muscle, increase power, and transform your physique with proven strength training methods.', '["Progressive overload programming", "Compound and isolation exercises", "Strength testing and benchmarks", "Muscle building focus", "Recovery and nutrition guidance"]'::jsonb, 'https://images.pexels.com/photos/1552249/pexels-photo-1552249.jpeg?auto=compress&cs=tinysrgb&w=800', 5),
  ('Functional Fitness', 'Users', 8500, 'session', 'Real-world movement patterns and exercises that improve everyday strength, mobility, and flexibility.', '["Movement pattern assessment", "Mobility and flexibility work", "Core strengthening", "Balance and coordination", "Injury prevention focus"]'::jsonb, 'https://images.pexels.com/photos/4162487/pexels-photo-4162487.jpeg?auto=compress&cs=tinysrgb&w=800', 6);

-- Insert default packages
INSERT INTO training_packages (name, price, savings_text, description, sessions, features, is_popular, display_order) VALUES
  ('Starter', 38000, 'Save $20', '4 Training Sessions', 4, '["4 one-on-one sessions", "Fitness assessment", "Custom workout plan", "Email support"]'::jsonb, false, 1),
  ('Transformation', 72000, 'Save $80', '8 Sessions + Nutrition', 8, '["8 one-on-one sessions", "Comprehensive assessment", "Custom workout & meal plan", "Weekly check-ins", "Priority scheduling", "Progress photos"]'::jsonb, true, 2),
  ('Elite Athlete', 132000, 'Save $180', '12 Sessions + Full Support', 12, '["12 one-on-one sessions", "Full nutrition coaching", "Sport-specific programming", "Unlimited messaging", "Performance testing", "Video analysis", "Supplement recommendations"]'::jsonb, false, 3);
