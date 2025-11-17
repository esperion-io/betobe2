-- Add price_adjustment_frequency_other field
ALTER TABLE questionnaire_responses 
ADD COLUMN IF NOT EXISTS price_adjustment_frequency_other TEXT;