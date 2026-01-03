/*
  # Create contact submissions table

  ## Summary
  Creates a table to store contact form submissions from the personal trainer website.

  ## Tables Created
  1. `contact_submissions`
    - `id` (uuid, primary key) - Unique identifier for each submission
    - `name` (text, required) - Full name of the person contacting
    - `email` (text, required) - Email address for follow-up
    - `phone` (text, optional) - Phone number for contact
    - `service` (text, required) - Service they are interested in
    - `message` (text, required) - Their message/inquiry
    - `created_at` (timestamptz) - Timestamp of submission

  ## Security
  - Enable Row Level Security (RLS)
  - Add policy for anonymous users to insert their contact submissions
  - No select/update/delete policies (only staff should access via dashboard)

  ## Notes
  - This table collects inquiries from potential clients
  - Data is stored securely with RLS enabled
  - Anonymous users can only insert, not read or modify data
*/

CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  service text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact form"
  ON contact_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);