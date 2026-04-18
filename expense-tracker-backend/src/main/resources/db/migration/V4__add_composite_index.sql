-- V4: Add composite index for combined date and category filtering
CREATE INDEX idx_expenses_date_category ON expenses (date DESC, category);