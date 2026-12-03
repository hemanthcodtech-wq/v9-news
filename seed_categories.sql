-- First, reset all
UPDATE categories SET is_header = 0, sort_order = 999;

-- Set requested header categories
UPDATE categories SET is_header = 1, sort_order = 1 WHERE id = 'telangana';
UPDATE categories SET is_header = 1, sort_order = 2 WHERE id = 'andhra';
UPDATE categories SET is_header = 1, sort_order = 3 WHERE id = 'politics';
UPDATE categories SET is_header = 1, sort_order = 4 WHERE id = 'breaking';
UPDATE categories SET is_header = 1, sort_order = 5 WHERE id = 'crime';
UPDATE categories SET is_header = 1, sort_order = 6 WHERE id = 'sports';
UPDATE categories SET is_header = 1, sort_order = 7 WHERE id = 'health';
UPDATE categories SET is_header = 1, sort_order = 8 WHERE id = 'latest';

-- Ensure Stories and Rashtriyam exist or handle them
INSERT IGNORE INTO categories (id, name, path, is_header, sort_order) VALUES ('stories', 'స్టోరీలు', '/category/stories', 1, 9);
INSERT IGNORE INTO categories (id, name, path, is_header, sort_order) VALUES ('rashtriyam', 'రాష్ట్రీయం', '/category/rashtriyam', 1, 10);

UPDATE categories SET is_header = 1, sort_order = 11 WHERE id = 'national';
UPDATE categories SET is_header = 1, sort_order = 12 WHERE id = 'international';

-- Remove women from header explicitly if it was there
UPDATE categories SET is_header = 0 WHERE id = 'women';
