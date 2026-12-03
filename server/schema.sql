-- V9 Studio News Portal - Complete MySQL Schema

-- 1. Users Table (Admin & Employees - Staff)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    emp_id VARCHAR(50) UNIQUE NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    joined_date DATE NOT NULL,
    avatar TEXT,
    allowed_categories JSON
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    path VARCHAR(255) NOT NULL,
    parent_id VARCHAR(50) NULL,
    sort_order INT DEFAULT 0,
    is_header BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. Articles Table
CREATE TABLE IF NOT EXISTS articles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title TEXT NOT NULL,
    slug VARCHAR(255) DEFAULT NULL,
    category_id VARCHAR(50) NOT NULL,
    image TEXT,
    excerpt TEXT,
    content LONGTEXT,
    video_url TEXT,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    author_id VARCHAR(50),
    author_name VARCHAR(255),
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    views INT DEFAULT 0,
    rejection_reason TEXT,
    likes_count INT DEFAULT 0,
    dislikes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    location VARCHAR(255) DEFAULT NULL,
    INDEX idx_slug (slug),
    INDEX idx_category (category_id),
    INDEX idx_status (status),
    INDEX idx_author (author_id),
    INDEX idx_views (views),
    INDEX idx_submitted (submitted_at)
);

-- 4. CMS Pages
CREATE TABLE IF NOT EXISTS cms_pages (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT,
    last_updated DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    target_user_id VARCHAR(50) DEFAULT NULL,
    target_role ENUM('admin', 'employee', 'all') DEFAULT 'all',
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    related_id VARCHAR(50) DEFAULT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_target_user (target_user_id),
    INDEX idx_target_role (target_role),
    INDEX idx_read (is_read)
);

-- 6. E-Paper Editions
CREATE TABLE IF NOT EXISTS epaper_editions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image TEXT,
    edition_date DATE NOT NULL,
    pages INT DEFAULT 1,
    pdf_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (edition_date)
);

-- 7. E-Paper Page Images (Multiple images for E-Paper)
CREATE TABLE IF NOT EXISTS epaper_page_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    edition_id INT NOT NULL,
    page_no INT NOT NULL,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (edition_id) REFERENCES epaper_editions(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_edition_page (edition_id, page_no),
    KEY idx_edition_id (edition_id)
);

-- 8. Breaking News
CREATE TABLE IF NOT EXISTS breaking_news (
    id INT AUTO_INCREMENT PRIMARY KEY,
    text TEXT NOT NULL,
    article_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
);

-- 9. Video Gallery
CREATE TABLE IF NOT EXISTS video_gallery (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title TEXT NOT NULL,
    thumbnail TEXT,
    video_url TEXT NOT NULL,
    category_id VARCHAR(50) DEFAULT NULL,
    author_id VARCHAR(50) DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
);

-- 10. User Accounts (Public readers)
CREATE TABLE IF NOT EXISTS user_accounts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar TEXT,
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Saved Articles (Bookmarks)
CREATE TABLE IF NOT EXISTS saved_articles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    article_id INT NOT NULL,
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_save (user_id, article_id),
    FOREIGN KEY (user_id) REFERENCES user_accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- 12. Article Reactions (Likes/Dislikes)
CREATE TABLE IF NOT EXISTS article_reactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    article_id INT NOT NULL,
    type ENUM('like', 'dislike') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_reaction (user_id, article_id),
    FOREIGN KEY (user_id) REFERENCES user_accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- 13. Article Comments
CREATE TABLE IF NOT EXISTS article_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    article_id INT NOT NULL,
    comment_text TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user_accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    INDEX idx_article (article_id),
    INDEX idx_status (status)
);

-- 14. Article Shares
CREATE TABLE IF NOT EXISTS article_shares (
    id INT AUTO_INCREMENT PRIMARY KEY,
    article_id INT NOT NULL,
    platform VARCHAR(50), -- e.g., 'whatsapp', 'facebook', 'twitter'
    user_id INT NULL, -- NULL if shared by anonymous
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- 15. Settings
CREATE TABLE IF NOT EXISTS settings (
    setting_key VARCHAR(191) PRIMARY KEY,
    setting_value TEXT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 16. Article Categories (Multi-category mapping)
CREATE TABLE IF NOT EXISTS article_categories (
    article_id INT NOT NULL,
    category_id VARCHAR(50) NOT NULL,
    PRIMARY KEY (article_id, category_id),
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 17. E-Paper Clips
CREATE TABLE IF NOT EXISTS epaper_clips (
    id VARCHAR(100) PRIMARY KEY,
    edition_id INT NOT NULL,
    page_no INT NOT NULL,
    image_url TEXT NOT NULL,
    clip_rect JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (edition_id) REFERENCES epaper_editions(id) ON DELETE CASCADE
);

-- 18. Advertisements
CREATE TABLE IF NOT EXISTS ads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    image_url TEXT NOT NULL,
    link_url TEXT DEFAULT NULL,
    placement ENUM('header_banner', 'sidebar', 'in_article') NOT NULL DEFAULT 'sidebar',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
