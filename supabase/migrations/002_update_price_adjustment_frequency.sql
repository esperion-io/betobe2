-- Update price_adjustment_frequency to be an array field to support multiple selections
ALTER TABLE questionnaire_responses 
ALTER COLUMN price_adjustment_frequency TYPE TEXT[] 
USING CASE 
    WHEN price_adjustment_frequency IS NULL THEN NULL
    ELSE ARRAY[price_adjustment_frequency]
END;