UPDATE articles SET slug = id WHERE slug IS NULL OR slug = '';
