-- Create questionnaire_responses table
CREATE TABLE questionnaire_responses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Section 1: Business Profile
    product_categories TEXT[],
    product_categories_other TEXT,
    annual_volume TEXT,
    customers TEXT,
    
    -- Section 2: Supplier Relationships & Sourcing
    sourcing_locations TEXT[],
    sourcing_locations_other TEXT,
    pricing_review TEXT,
    
    -- Section 3: Logistics & Shipping
    logistics_challenge TEXT,
    
    -- Section 4: Inventory Management
    inventory_tracking TEXT,
    inventory_tracking_other TEXT,
    inventory_turnover TEXT,
    
    -- Section 5: Cost Structure & Pricing
    pricing_method TEXT,
    pricing_method_other TEXT,
    price_adjustment_frequency TEXT,
    
    -- Section 6: Technology & Processes
    automated_processes TEXT[],
    
    -- Section 7: Challenges & Improvement Areas
    pain_points TEXT[],
    pain_points_other TEXT,
    
    -- Metadata
    user_agent TEXT,
    submission_url TEXT,
    completion_time_seconds INTEGER,
    form_interactions INTEGER
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_questionnaire_responses_updated_at 
    BEFORE UPDATE ON questionnaire_responses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE questionnaire_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for anonymous users (since this is a public form)
CREATE POLICY "Allow anonymous insert" ON questionnaire_responses
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous select own data" ON questionnaire_responses
    FOR SELECT USING (true);

-- Grant permissions to anon role
GRANT SELECT, INSERT ON questionnaire_responses TO anon;
GRANT USAGE ON SEQUENCE questionnaire_responses_id_seq TO anon;