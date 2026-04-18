-- V2: Add index on date column for sorting and range queries
CREATE INDEX idx_expenses_date ON expenses (date DESC);