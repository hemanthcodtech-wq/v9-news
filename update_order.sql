UPDATE categories SET sort_order = 1 WHERE id = 'ts-adilabad';
UPDATE categories SET sort_order = 2 WHERE id = 'ts-karimnagar';
UPDATE categories SET sort_order = 3 WHERE id = 'ts-sircilla';
SELECT id, name, sort_order FROM categories WHERE parent_id = 'telangana' ORDER BY sort_order ASC, name ASC LIMIT 10;
