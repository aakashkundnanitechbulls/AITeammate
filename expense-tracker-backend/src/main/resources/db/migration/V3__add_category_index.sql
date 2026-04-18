-- V3: Add index on category column for filtering and aggregation
CREATE INDEX idx_expenses_category ON expenses (category);