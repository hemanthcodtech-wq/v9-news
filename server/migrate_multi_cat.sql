-- Migration script for Breaking News and Multi-Category support

-- 1. Update breaking_news table
ALTER TABLE breaking_news ADD COLUMN article_id INT NULL;
ALTER TABLE breaking_news ADD CONSTRAINT fk_breaking_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL;

-- 2. Create article_categories mapping table
CREATE TABLE IF NOT EXISTS article_categories (
    article_id INT NOT NULL,
    category_id VARCHAR(50) NOT NULL,
    PRIMARY KEY (article_id, category_id),
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 3. Populate article_categories with existing data
INSERT IGNORE INTO article_categories (article_id, category_id)
SELECT id, category_id FROM articles;
