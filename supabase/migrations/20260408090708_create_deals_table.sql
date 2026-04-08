/*
  # Create Deals Table for Scowt Platform

  ## Overview
  Creates the core deals table for storing local business promotions and specials.

  ## New Tables
  
  ### `deals`
  - `id` (uuid, primary key) - Unique identifier for each deal
  - `business_name` (text) - Name of the business offering the deal
  - `contact_number` (text) - Business contact phone number
  - `deal_description` (text) - Full description of the deal/promotion
  - `category` (text) - Type of deal: food, retail, beauty, fitness, or entertainment
  - `area` (text) - Suburb or area where the deal is available
  - `expiry_date` (date) - When the deal expires
  - `active` (boolean) - Whether the deal is currently active (default: true)
  - `created_at` (timestamptz) - When the deal was submitted
  
  ## Security
  
  - Enable Row Level Security on the deals table
  - Allow public read access to active deals (for the WhatsApp bot to fetch deals)
  - Allow public insert access (for businesses to submit deals via the form)
  - Require authentication for update/delete operations (for future admin panel)
*/

-- Create the deals table
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  contact_number text NOT NULL,
  deal_description text NOT NULL,
  category text NOT NULL CHECK (category IN ('food', 'retail', 'beauty', 'fitness', 'entertainment')),
  area text NOT NULL,
  expiry_date date NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read active deals (for WhatsApp bot and public viewing)
CREATE POLICY "Anyone can view active deals"
  ON deals
  FOR SELECT
  USING (active = true);

-- Allow anyone to insert new deals (for business submission form)
CREATE POLICY "Anyone can submit deals"
  ON deals
  FOR INSERT
  WITH CHECK (true);

-- Only authenticated users can update deals (for future admin functionality)
CREATE POLICY "Authenticated users can update deals"
  ON deals
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Only authenticated users can delete deals (for future admin functionality)
CREATE POLICY "Authenticated users can delete deals"
  ON deals
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index for faster filtering by area and category
CREATE INDEX IF NOT EXISTS deals_area_idx ON deals(area);
CREATE INDEX IF NOT EXISTS deals_category_idx ON deals(category);
CREATE INDEX IF NOT EXISTS deals_active_idx ON deals(active);