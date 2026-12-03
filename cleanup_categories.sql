UPDATE articles SET category_id = 'andhra' WHERE category_id = 'ap';
UPDATE articles SET category_id = 'cinema' WHERE category_id = 'movies';
UPDATE articles SET category_id = 'telangana' WHERE category_id = 'world';
UPDATE articles SET category_id = 'national' WHERE category_id = 'india';
DELETE FROM categories WHERE id IN ('ap', 'movies', 'world', 'india');
