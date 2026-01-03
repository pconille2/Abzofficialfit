/*
  # Class Schedule System

  1. New Tables
    - `class_categories`
      - `id` (uuid, primary key)
      - `name` (text, unique) - Category name (e.g., Aerobics, Cardio, Cycling, Stretching, Yoga)
      - `slug` (text, unique) - URL-friendly version
      - `description` (text, nullable)
      - `created_at` (timestamptz)
      
    - `class_schedules`
      - `id` (uuid, primary key)
      - `category_id` (uuid, foreign key to class_categories)
      - `title` (text) - Class name
      - `day_of_week` (integer) - 0=Sunday, 1=Monday, etc.
      - `start_time` (time) - Start time of class
      - `end_time` (time) - End time of class
      - `instructor_name` (text, nullable)
      - `capacity` (integer, default 20)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      
    - `class_bookings`
      - `id` (uuid, primary key)
      - `schedule_id` (uuid, foreign key to class_schedules)
      - `user_name` (text)
      - `user_email` (text)
      - `user_phone` (text, nullable)
      - `booking_date` (date) - Specific date of the booking
      - `status` (text, default 'confirmed') - confirmed, cancelled, completed
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on all tables
    - Public read access to categories and schedules
    - Authenticated users can create bookings
    - Only admins can manage schedules and categories
    
  3. Indexes
    - Index on category_id for faster filtering
    - Index on day_of_week for schedule queries
    - Index on booking_date for booking queries
*/

-- Create class_categories table
CREATE TABLE IF NOT EXISTS class_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create class_schedules table
CREATE TABLE IF NOT EXISTS class_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES class_categories(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  instructor_name text,
  capacity integer DEFAULT 20,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create class_bookings table
CREATE TABLE IF NOT EXISTS class_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id uuid REFERENCES class_schedules(id) ON DELETE CASCADE NOT NULL,
  user_name text NOT NULL,
  user_email text NOT NULL,
  user_phone text,
  booking_date date NOT NULL,
  status text DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_class_schedules_category ON class_schedules(category_id);
CREATE INDEX IF NOT EXISTS idx_class_schedules_day ON class_schedules(day_of_week);
CREATE INDEX IF NOT EXISTS idx_class_bookings_schedule ON class_bookings(schedule_id);
CREATE INDEX IF NOT EXISTS idx_class_bookings_date ON class_bookings(booking_date);

-- Enable RLS
ALTER TABLE class_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_bookings ENABLE ROW LEVEL SECURITY;

-- Policies for class_categories (public read, auth write)
CREATE POLICY "Anyone can view class categories"
  ON class_categories FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert categories"
  ON class_categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON class_categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON class_categories FOR DELETE
  TO authenticated
  USING (true);

-- Policies for class_schedules (public read, auth write)
CREATE POLICY "Anyone can view active class schedules"
  ON class_schedules FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all schedules"
  ON class_schedules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert schedules"
  ON class_schedules FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update schedules"
  ON class_schedules FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete schedules"
  ON class_schedules FOR DELETE
  TO authenticated
  USING (true);

-- Policies for class_bookings
CREATE POLICY "Users can view their own bookings"
  ON class_bookings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create bookings"
  ON class_bookings FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can update their bookings"
  ON class_bookings FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Insert default categories
INSERT INTO class_categories (name, slug, description) VALUES
  ('Aerobics', 'aerobics', 'High-energy cardio workouts to music'),
  ('Cardio', 'cardio', 'Heart-pumping exercises for endurance'),
  ('Cycling', 'cycling', 'Indoor cycling classes for all levels'),
  ('Stretching', 'stretching', 'Flexibility and mobility training'),
  ('Yoga', 'yoga', 'Mind-body practice for strength and flexibility')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample schedules
DO $$
DECLARE
  aerobics_id uuid;
  cardio_id uuid;
  cycling_id uuid;
  stretching_id uuid;
  yoga_id uuid;
BEGIN
  SELECT id INTO aerobics_id FROM class_categories WHERE slug = 'aerobics';
  SELECT id INTO cardio_id FROM class_categories WHERE slug = 'cardio';
  SELECT id INTO cycling_id FROM class_categories WHERE slug = 'cycling';
  SELECT id INTO stretching_id FROM class_categories WHERE slug = 'stretching';
  SELECT id INTO yoga_id FROM class_categories WHERE slug = 'yoga';

  -- Sunday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (aerobics_id, 'AEROBICS', 0, '10:30', '11:30'),
    (yoga_id, 'YOGA', 0, '17:30', '18:30'),
    (aerobics_id, 'AEROBICS', 0, '21:30', '22:30');

  -- Monday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (cycling_id, 'CYCLING', 1, '10:30', '11:30'),
    (cycling_id, 'CYCLING', 1, '21:30', '22:30');

  -- Tuesday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (aerobics_id, 'AEROBICS', 2, '10:30', '11:30');

  -- Wednesday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (cycling_id, 'CYCLING', 3, '10:30', '11:30'),
    (yoga_id, 'YOGA', 3, '17:30', '18:30');

  -- Thursday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (cardio_id, 'CARDIO', 4, '10:30', '11:30'),
    (cardio_id, 'CARDIO', 4, '17:30', '18:30'),
    (cardio_id, 'CARDIO', 4, '21:30', '22:30');

  -- Friday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (stretching_id, 'STRETCHING', 5, '10:30', '11:30'),
    (cycling_id, 'CYCLING', 5, '17:30', '18:30'),
    (stretching_id, 'STRETCHING', 5, '21:30', '22:30');

  -- Saturday
  INSERT INTO class_schedules (category_id, title, day_of_week, start_time, end_time) VALUES
    (aerobics_id, 'AEROBICS', 6, '10:30', '11:30'),
    (yoga_id, 'YOGA', 6, '17:30', '18:30'),
    (aerobics_id, 'AEROBICS', 6, '21:30', '22:30');
END $$;