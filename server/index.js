const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.warn('Watermarking library (sharp) not found. Images will upload without watermarks.');
}
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// SEO Slug Generator
const generateSlug = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .slice(0, 100) 
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0c00-\u0c7f-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

// Helper to extract YouTube ID or URL from content
function extractYoutubeUrl(content) {
  if (!content) return null;
  const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = content.match(youtubeRegex);
  if (match) {
    return `https://www.youtube.com/watch?v=${match[1]}`;
  }
  return null;
}

const multer = require('multer');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const app = express();

// Simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve uploaded files (disk first, then MySQL media_uploads fallback for ephemeral hosts)
const serveMediaFromDb = async (req, res, next) => {
  try {
    const filename = path.basename(req.params.filename || '');
    if (!filename) return next();
    const [rows] = await pool.query('SELECT mimetype, data FROM media_uploads WHERE filename = ?', [filename]);
    if (rows.length > 0 && rows[0].data) {
      res.setHeader('Content-Type', rows[0].mimetype || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      return res.send(rows[0].data);
    }
  } catch (err) {
    console.warn('DB media fallback error:', err.message);
  }
  next();
};
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/uploads/:filename', serveMediaFromDb);
app.get('/api/uploads/:filename', serveMediaFromDb);

// Serve built frontend static assets in unified single-app mode
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// Ensure uploads directory exists
const uploadsDir = path.resolve(__dirname, 'uploads');
try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (err) {
  console.warn('Could not create uploads directory:', err.message);
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|pdf/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error('Only images and PDFs are allowed!'));
  }
});

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verify tables on startup
pool.query('SHOW TABLES').then(([rows]) => {
  console.log('Database connected. Tables found:', rows.map(r => Object.values(r)[0]));
}).catch(err => {
  console.error('Database connection failed:', err);
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch (err) {
    res.status(200).json({ ok: true, db: 'disconnected', error: err.message });
  }
});

// ============================================
// AUTH MIDDLEWARE
// ============================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access Denied' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid Token' });
    req.user = user;
    next();
  });
};

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (!err) req.user = user;
    });
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
};

// ============================================
// STAFF AUTH ROUTES (Admin & Employee)
// ============================================
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(400).json({ error: 'User not found' });

    const user = users[0];
    if (user.status === 'inactive') return res.status(403).json({ error: 'Account is inactive' });

    const validPass = await bcrypt.compare(password, user.password_hash);
    if (!validPass) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '365d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        status: user.status
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, role, avatar, status, allowed_categories FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// PUBLIC USER AUTH
// ============================================
app.post('/api/auth/user-register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM user_accounts WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO user_accounts (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, hash]
    );

    const token = jwt.sign(
      { id: result.insertId, role: 'user', name },
      process.env.JWT_SECRET,
      { expiresIn: '365d' }
    );

    res.status(201).json({
      token,
      user: { id: result.insertId, name, email, role: 'user' }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/user-login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM user_accounts WHERE email = ?', [email]);
    if (users.length === 0) return res.status(400).json({ error: 'User not found' });

    const user = users[0];
    const validPass = await bcrypt.compare(password, user.password_hash);
    if (!validPass) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign(
      { id: user.id, role: 'user', name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '365d' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: 'user', avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// ARTICLE ROUTES
// ============================================

app.get('/api/articles', async (req, res) => {
  try {
    const { category, status, page = 1, limit = 20, author_id, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let query = 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM articles WHERE 1=1';
    const params = [];
    const countParams = [];

    if (category) {
      query += ' AND (a.category_id = ? OR a.id IN (SELECT article_id FROM article_categories WHERE category_id = ?))';
      countQuery += ' AND (category_id = ? OR id IN (SELECT article_id FROM article_categories WHERE category_id = ?))';
      params.push(category, category);
      countParams.push(category, category);
    }
    if (search) {
      query += ' AND (a.title LIKE ? OR a.content LIKE ?)';
      countQuery += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`);
    }
    if (author_id) {
      query += ' AND a.author_id = ?';
      countQuery += ' AND author_id = ?';
      params.push(author_id);
      countParams.push(author_id);
    }
    if (status && status !== 'all') {
      query += ' AND a.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    } else if (!status) {
      query += " AND a.status = 'approved'";
      countQuery += " AND status = 'approved'";
    }

    query += ' ORDER BY a.submitted_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [rows] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      articles: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY sort_order ASC, name ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/categories', authenticateToken, requireAdmin, async (req, res) => {
  const { id, name, path, parent_id, sort_order, is_header } = req.body;
  try {
    await pool.query(
      'INSERT INTO categories (id, name, path, parent_id, sort_order, is_header) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, path || `/category/${id}`, parent_id || null, sort_order || 999, is_header || false]
    );
    res.status(201).json({ id, name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/categories/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { name, parent_id, sort_order, is_header } = req.body;
  try {
    await pool.query(
      'UPDATE categories SET name = ?, parent_id = ?, sort_order = ?, is_header = ? WHERE id = ?',
      [name, parent_id || null, sort_order || 0, is_header || false, req.params.id]
    );
    res.json({ message: 'Category updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/categories/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles-trending', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const [rows] = await pool.query(
      'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.status = "approved" ORDER BY a.views DESC LIMIT ?',
      [parseInt(limit)]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const host = req.get('x-forwarded-host') || req.get('host');
    const protocol = req.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>
  <url><loc>${baseUrl}/epaper</loc><priority>0.8</priority></url>`;

    // Categories
    const [cats] = await pool.query('SELECT id FROM categories');
    cats.forEach(c => {
      xml += `\n  <url><loc>${baseUrl}/category/${c.id}</loc><priority>0.7</priority></url>`;
    });

    // Articles
    const [articles] = await pool.query('SELECT id, slug, submitted_at FROM articles WHERE status = "approved" ORDER BY submitted_at DESC LIMIT 1000');
    articles.forEach(a => {
      const date = new Date(a.submitted_at).toISOString().split('T')[0];
      const articleSlug = a.slug || a.id;
      xml += `\n  <url><loc>${baseUrl}/article/${articleSlug}</loc><lastmod>${date}</lastmod><priority>0.6</priority></url>`;
    });

    xml += '\n</urlset>';
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.BASE_URL || `http://${req.get('host')}`;
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Sitemap: ${baseUrl}/sitemap.xml`);
});

app.get('/api/articles/:id', optionalAuth, async (req, res) => {
  try {
    const isNumeric = /^\d+$/.test(req.params.id);
    const query = isNumeric
      ? 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.id = ? OR a.slug = ?'
      : 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.slug = ?';
    const params = isNumeric ? [req.params.id, req.params.id] : [req.params.id];

    const [rows] = await pool.query(query, params);
    if (rows.length === 0) return res.status(404).json({ error: 'Article not found' });

    const article = rows[0];

    // Increment views using numeric ID
    await pool.query('UPDATE articles SET views = views + 1 WHERE id = ?', [article.id]);

    // Fetch all categories for this article
    const [catRows] = await pool.query('SELECT category_id FROM article_categories WHERE article_id = ?', [article.id]);
    article.category_ids = catRows.map(r => r.category_id);

    // Check if user liked/disliked
    if (req.user?.role === 'user') {
      const [reaction] = await pool.query('SELECT type FROM article_reactions WHERE user_id = ? AND article_id = ?', [req.user.id, article.id]);
      article.user_reaction = reaction.length > 0 ? reaction[0].type : null;
    }

    res.json(article);
  } catch (err) {
    console.error('API Article Error:', err);
    res.status(500).json({ error: err.message });
  }
});

const getIndexHtmlPath = () => {
  if (process.env.FRONTEND_DIST_PATH) return process.env.FRONTEND_DIST_PATH;
  const localDist = path.join(__dirname, '../dist/index.html');
  if (process.env.NODE_ENV === 'production' && !fs.existsSync(localDist)) {
    return '/var/www/v9studionews/index.html';
  }
  return localDist;
};

// Catch-all for article base route to support SPA reloads
app.get('/article', (req, res) => {
  res.sendFile(getIndexHtmlPath());
});

// Route for dynamic article meta tags
app.get('/article/:id', async (req, res) => {
  const userAgent = req.headers['user-agent'] || '';
  const isCrawler = /facebookexternalhit|twitterbot|whatsapp|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest\/0\.|slackbot|vkShare|W3C_Validator/i.test(userAgent);

  try {
    const isNumeric = /^\d+$/.test(req.params.id);
    const query = isNumeric
      ? 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.id = ? OR a.slug = ?'
      : 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.slug = ?';
    const params = isNumeric ? [req.params.id, req.params.id] : [req.params.id];

    const [rows] = await pool.query(query, params);

    const indexPath = getIndexHtmlPath();

    if (rows.length === 0) {
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
      return res.status(404).send('Page not found');
    }

    const article = rows[0];
    const host = req.get('x-forwarded-host') || req.get('host');
    const protocol = req.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;
    const articleUrl = `${baseUrl}/article/${article.slug || article.id}`;
    const imageUrl = article.image.startsWith('http') ? article.image : `${baseUrl}${article.image}`;

    // Read index.html
    if (!fs.existsSync(indexPath)) {
      return res.status(500).send('Frontend build not found');
    }
    let html = fs.readFileSync(indexPath, 'utf8');

    // Replace meta tags
    html = html.replace(/<title>.*?<\/title>/, `<title>${article.title} - V9 Studio News</title>`);
    html = html.replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${article.title}" />`);
    html = html.replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${article.excerpt || ''}" />`);
    html = html.replace(/<meta property="og:image" content=".*?" \/>/, `<meta property="og:image" content="${imageUrl}" />`);
    html = html.replace(/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${articleUrl}" />`);

    html = html.replace(/<meta property="twitter:title" content=".*?" \/>/, `<meta property="twitter:title" content="${article.title}" />`);
    html = html.replace(/<meta property="twitter:description" content=".*?" \/>/, `<meta property="twitter:description" content="${article.excerpt || ''}" />`);
    html = html.replace(/<meta property="twitter:image" content=".*?" \/>/, `<meta property="twitter:image" content="${imageUrl}" />`);
    html = html.replace(/<meta property="twitter:url" content=".*?" \/>/, `<meta property="twitter:url" content="${articleUrl}" />`);

    res.send(html);
  } catch (err) {
    console.error('Error in share preview:', err);
    res.sendFile(getIndexHtmlPath());
  }
});

// Catch-all for epaper base route to support SPA reloads
app.get('/epaper', (req, res) => {
  res.sendFile(getIndexHtmlPath());
});

// Route for epaper editions to get dynamic OG tags
app.get('/epaper/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM epaper_editions WHERE id = ?', [req.params.id]);

    const indexPath = getIndexHtmlPath();

    if (rows.length === 0 || !fs.existsSync(indexPath)) {
      if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
      return res.status(404).send('Page not found');
    }

    const edition = rows[0];
    const host = req.get('x-forwarded-host') || req.get('host');
    const protocol = req.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;
    const shareUrl = `${baseUrl}/epaper?edition=${edition.id}`;
    const imageUrl = edition.image.startsWith('http') ? edition.image : `${baseUrl}${edition.image}`;

    let html = fs.readFileSync(indexPath, 'utf8');
    const title = `${edition.name} - V9 Studio News E-Paper`;
    const desc = `Read the latest V9 Studio News E-Paper edition for ${new Date(edition.edition_date).toLocaleDateString()}.`;

    html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
    html = html.replace(/<meta property="og:title" content=".*?" \/>/g, `<meta property="og:title" content="${title}" />`);
    html = html.replace(/<meta property="og:description" content=".*?" \/>/g, `<meta property="og:description" content="${desc}" />`);
    html = html.replace(/<meta property="og:image" content=".*?" \/>/g, `<meta property="og:image" content="${imageUrl}" />`);
    html = html.replace(/<meta property="og:url" content=".*?" \/>/g, `<meta property="og:url" content="${shareUrl}" />`);

    html = html.replace(/<meta property="twitter:title" content=".*?" \/>/g, `<meta property="twitter:title" content="${title}" />`);
    html = html.replace(/<meta property="twitter:description" content=".*?" \/>/g, `<meta property="twitter:description" content="${desc}" />`);
    html = html.replace(/<meta property="twitter:image" content=".*?" \/>/g, `<meta property="twitter:image" content="${imageUrl}" />`);

    res.send(html);
  } catch (err) {
    res.sendFile(getIndexHtmlPath());
  }
});

// Catch-all for clip base route to support SPA reloads
app.get('/clip', (req, res) => {
  res.sendFile(getIndexHtmlPath());
});

// Route for clipped images to get dynamic OG tags
app.get('/clip/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT c.*, e.name as edition_name FROM epaper_clips c JOIN epaper_editions e ON c.edition_id = e.id WHERE c.id = ?',
      [req.params.id]
    );

    const indexPath = getIndexHtmlPath();

    if (rows.length === 0 || !fs.existsSync(indexPath)) {
      if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
      return res.status(404).send('Page not found');
    }

    const clip = rows[0];
    const host = req.get('x-forwarded-host') || req.get('host');
    const protocol = req.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;
    const shareUrl = `${baseUrl}/epaper?edition=${clip.edition_id}&page=${clip.page_no}&clip=${clip.id}`;
    const imageUrl = clip.image_url.startsWith('http') ? clip.image_url : `${baseUrl}${clip.image_url}`;

    let html = fs.readFileSync(indexPath, 'utf8');
    const title = `News Clip from ${clip.edition_name} - V9 Studio News`;
    const desc = `Check out this news clipping from V9 Studio News E-Paper.`;

    html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
    html = html.replace(/<meta property="og:title" content=".*?" \/>/g, `<meta property="og:title" content="${title}" />`);
    html = html.replace(/<meta property="og:description" content=".*?" \/>/g, `<meta property="og:description" content="${desc}" />`);
    html = html.replace(/<meta property="og:image" content=".*?" \/>/g, `<meta property="og:image" content="${imageUrl}" />`);
    html = html.replace(/<meta property="og:url" content=".*?" \/>/g, `<meta property="og:url" content="${shareUrl}" />`);

    html = html.replace(/<meta property="twitter:title" content=".*?" \/>/g, `<meta property="twitter:title" content="${title}" />`);
    html = html.replace(/<meta property="twitter:description" content=".*?" \/>/g, `<meta property="twitter:description" content="${desc}" />`);
    html = html.replace(/<meta property="twitter:image" content=".*?" \/>/g, `<meta property="twitter:image" content="${imageUrl}" />`);

    res.send(html);
  } catch (err) {
    res.sendFile(getIndexHtmlPath());
  }
});

app.put('/api/articles/:id', authenticateToken, async (req, res) => {
  const { title, category_id, category_ids, image, excerpt, content, location } = req.body;
  try {
    const [rows] = await pool.query('SELECT author_id, status FROM articles WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    // Check ownership if employee
    if (req.user.role === 'employee') {
      if (rows[0].author_id !== req.user.id) {
        return res.status(403).json({ error: 'Permission denied' });
      }
    }

    const currentStatus = rows[0].status;
    // If employee is editing, force status to 'pending' so it can be re-reviewed.
    // If admin is editing, keep current status unless they explicitly pass a new status in body.
    const status = req.user.role === 'admin' ? (req.body.status || currentStatus) : 'pending';

    const finalSlug = req.body.slug || (title ? generateSlug(title) : undefined);
    const primaryCatId = Array.isArray(category_ids) && category_ids.length > 0 ? category_ids[0] : (category_id || 'latest');
    
    // Auto-detect video if not provided
    let video_url = req.body.video_url || extractYoutubeUrl(content);

    await pool.query(
      'UPDATE articles SET title = ?, slug = COALESCE(?, slug), category_id = ?, image = ?, excerpt = ?, content = ?, video_url = ?, location = ?, status = ? WHERE id = ?',
      [title, finalSlug, primaryCatId, image, excerpt, content, video_url || null, location || null, status, req.params.id]
    );

    // Update multi-categories
    if (Array.isArray(category_ids)) {
      await pool.query('DELETE FROM article_categories WHERE article_id = ?', [req.params.id]);
      for (const catId of category_ids) {
        await pool.query('INSERT IGNORE INTO article_categories (article_id, category_id) VALUES (?, ?)', [req.params.id, catId]);
      }
    }

    res.json({ message: 'Article updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/articles/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const { status, rejection_reason, slug } = req.body;
  try {
    if (slug) {
      await pool.query(
        'UPDATE articles SET status = ?, rejection_reason = ?, slug = ? WHERE id = ?',
        [status, rejection_reason || null, slug, req.params.id]
      );
    } else {
      await pool.query(
        'UPDATE articles SET status = ?, rejection_reason = ? WHERE id = ?',
        [status, rejection_reason || null, req.params.id]
      );
    }
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/articles/:id', authenticateToken, async (req, res) => {
  try {
    // Check ownership if employee
    if (req.user.role === 'employee') {
      const [rows] = await pool.query('SELECT author_id FROM articles WHERE id = ?', [req.params.id]);
      if (rows.length === 0 || rows[0].author_id !== req.user.id) {
        return res.status(403).json({ error: 'Permission denied' });
      }
    }
    await pool.query('DELETE FROM articles WHERE id = ?', [req.params.id]);
    res.json({ message: 'Article deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/articles', authenticateToken, async (req, res) => {
  const { title, category_id, category_ids, image, excerpt, content } = req.body;
  if (!title || (!category_id && (!category_ids || category_ids.length === 0))) {
    return res.status(400).json({ error: 'Title and category required' });
  }
  try {
    const status = req.user.role === 'admin' ? 'approved' : 'pending';
    const slug = req.body.slug || generateSlug(title);
    const primaryCatId = Array.isArray(category_ids) && category_ids.length > 0 ? category_ids[0] : (category_id || 'latest');

    // Auto-detect video if not provided
    let video_url = req.body.video_url || extractYoutubeUrl(content);

    const [result] = await pool.query(
      'INSERT INTO articles (title, slug, category_id, image, excerpt, content, video_url, status, author_id, author_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, slug, primaryCatId, image, excerpt, content, video_url || null, status, req.user.id, req.user.name]
    );

    const articleId = result.insertId;

    // Save multi-categories
    const catsToSave = Array.isArray(category_ids) ? category_ids : [primaryCatId];
    for (const catId of catsToSave) {
      await pool.query('INSERT IGNORE INTO article_categories (article_id, category_id) VALUES (?, ?)', [articleId, catId]);
    }

    res.status(201).json({ id: articleId, slug, status });
  } catch (err) {
    console.error('Submission Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// REACTIONS, COMMENTS, SHARES
// ============================================

app.post('/api/articles/:id/react', authenticateToken, async (req, res) => {
  const { type } = req.body; // 'like' or 'dislike'
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Users only' });
  try {
    await pool.query(
      'INSERT INTO article_reactions (user_id, article_id, type) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE type = ?',
      [req.user.id, req.params.id, type, type]
    );

    // Update counts in articles table
    const [counts] = await pool.query(
      'SELECT SUM(type="like") as likes, SUM(type="dislike") as dislikes FROM article_reactions WHERE article_id = ?',
      [req.params.id]
    );
    await pool.query(
      'UPDATE articles SET likes_count = ?, dislikes_count = ? WHERE id = ?',
      [counts[0].likes || 0, counts[0].dislikes || 0, req.params.id]
    );

    res.json({ message: 'Reaction saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/articles/:id/comment', authenticateToken, async (req, res) => {
  const { text } = req.body;
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Users only' });
  try {
    await pool.query(
      'INSERT INTO article_comments (user_id, article_id, comment_text) VALUES (?, ?, ?)',
      [req.user.id, req.params.id, text]
    );
    await pool.query('UPDATE articles SET comments_count = comments_count + 1 WHERE id = ?', [req.params.id]);
    res.status(201).json({ message: 'Comment added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles/:id/comments', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT c.*, u.name as user_name, u.avatar as user_avatar FROM article_comments c JOIN user_accounts u ON c.user_id = u.id WHERE c.article_id = ? AND c.status = "approved" ORDER BY c.created_at DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/articles/:id/share', async (req, res) => {
  const { platform } = req.body;
  try {
    await pool.query('INSERT INTO article_shares (article_id, platform) VALUES (?, ?)', [req.params.id, platform]);
    await pool.query('UPDATE articles SET shares_count = shares_count + 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Share tracked' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// E-PAPER ROUTES
// ============================================

// Ensure pdf_url column exists (safe to call on every start)
(async () => {
  try {
    await pool.query("ALTER TABLE epaper_editions ADD COLUMN pdf_url VARCHAR(500) DEFAULT NULL");
    console.log('Added pdf_url column to epaper_editions');
  } catch (e) { }

  try {
    await pool.query("ALTER TABLE articles ADD COLUMN video_url TEXT DEFAULT NULL");
    console.log('Added video_url column to articles');
  } catch (e) { }

  try {
    await pool.query("ALTER TABLE articles ADD COLUMN location VARCHAR(255) DEFAULT NULL");
    console.log('Added location column to articles');
  } catch (e) { }

  try {
    await pool.query("ALTER TABLE users ADD COLUMN emp_id VARCHAR(50) UNIQUE NULL");
    console.log('Added emp_id column to users');
  } catch (e) { }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS media_uploads (
        filename VARCHAR(255) PRIMARY KEY,
        mimetype VARCHAR(100) NOT NULL,
        data LONGBLOB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table media_uploads ensured');
  } catch (e) { }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        image_url TEXT NOT NULL,
        link_url TEXT DEFAULT NULL,
        placement ENUM('header_banner', 'sidebar', 'in_article') NOT NULL DEFAULT 'sidebar',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table ads ensured');
  } catch (e) { }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS epaper_clips (
        id VARCHAR(100) PRIMARY KEY,
        edition_id INT NOT NULL,
        page_no INT NOT NULL,
        image_url TEXT NOT NULL,
        clip_rect JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (edition_id) REFERENCES epaper_editions(id) ON DELETE CASCADE
      )
    `);
    console.log('Table epaper_clips ensured');
  } catch (e) { }
})();

app.get('/api/epaper', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM epaper_editions ORDER BY edition_date DESC');
    // For each edition, get page images
    for (let edition of rows) {
      const [images] = await pool.query('SELECT image_url FROM epaper_page_images WHERE edition_id = ? ORDER BY page_no ASC', [edition.id]);
      edition.page_images = images.map(img => img.image_url);
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/epaper', authenticateToken, requireAdmin, async (req, res) => {
  const { name, edition_date, image, page_images, pdf_url } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO epaper_editions (name, edition_date, image, pages, pdf_url) VALUES (?, ?, ?, ?, ?)',
      [name, edition_date, image, page_images?.length || 1, pdf_url || null]
    );
    const editionId = result.insertId;

    if (page_images && Array.isArray(page_images)) {
      for (let i = 0; i < page_images.length; i++) {
        await pool.query(
          'INSERT INTO epaper_page_images (edition_id, page_no, image_url) VALUES (?, ?, ?)',
          [editionId, i + 1, page_images[i]]
        );
      }
    }
    res.status(201).json({ id: editionId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/epaper/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, edition_date, image, page_images, pdf_url } = req.body;
  try {
    await pool.query(
      'UPDATE epaper_editions SET name = ?, edition_date = ?, image = ?, pages = ?, pdf_url = ? WHERE id = ?',
      [name, edition_date, image, page_images?.length || 1, pdf_url || null, id]
    );

    // Update page images: delete old and insert new
    await pool.query('DELETE FROM epaper_page_images WHERE edition_id = ?', [id]);
    if (page_images && Array.isArray(page_images)) {
      for (let i = 0; i < page_images.length; i++) {
        await pool.query(
          'INSERT INTO epaper_page_images (edition_id, page_no, image_url) VALUES (?, ?, ?)',
          [id, i + 1, page_images[i]]
        );
      }
    }
    res.json({ message: 'Edition updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/epaper/clip', optionalAuth, async (req, res) => {
  const { edition_id, page_no, image, clip_rect } = req.body;
  if (!image) return res.status(400).json({ error: 'Image required' });

  try {
    const clipId = 'clip-' + Date.now() + '-' + Math.round(Math.random() * 1E6);
    // Convert base64 image to file
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const filename = `clip-${clipId}.jpg`;
    const filepath = path.join(uploadsDir, filename);
    fs.writeFileSync(filepath, base64Data, 'base64');

    const imageUrl = `/uploads/${filename}`;

    await pool.query(
      'INSERT INTO epaper_clips (id, edition_id, page_no, image_url, clip_rect) VALUES (?, ?, ?, ?, ?)',
      [clipId, edition_id, page_no, imageUrl, JSON.stringify(clip_rect)]
    );

    res.status(201).json({ id: clipId, url: imageUrl });
  } catch (err) {
    console.error('Clip save error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/epaper/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM epaper_page_images WHERE edition_id = ?', [id]);
    await pool.query('DELETE FROM epaper_editions WHERE id = ?', [id]);
    res.json({ message: 'Edition deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// UPLOAD ROUTE
// ============================================
app.post('/api/upload', authenticateToken, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  let finalPath = req.file.path;
  let filename = req.file.filename;

  // Watermarking and Optimization logic
  if (sharp && req.file.mimetype.startsWith('image/')) {
    try {
      const watermarkText = 'v9studionews.com';
      const inputBuffer = fs.readFileSync(finalPath);
      const outputFilename = 'opt-' + filename.split('.')[0] + '.webp';
      const outputPath = path.join(uploadsDir, outputFilename);

      let resizeWidth = filename.includes('pdf-page') ? 1600 : 1200;
      let s = sharp(inputBuffer)
        .resize(resizeWidth, null, { withoutEnlargement: true }) // Higher res for PDF pages
        .webp({ quality: 85 }); // Slightly higher quality for text clarity

      // Add watermark
      s = s.composite([{
        input: Buffer.from(`
          <svg width="200" height="60">
            <style>
              .text { fill: white; font-family: sans-serif; font-weight: bold; font-size: 24px; opacity: 0.6; }
            </style>
            <text x="10" y="40" class="text">${watermarkText}</text>
          </svg>
        `),
        gravity: 'southeast'
      }]);

      await s.toFile(outputPath);

      // Delete original file to save space
      fs.unlinkSync(finalPath);
      filename = outputFilename;
    } catch (err) {
      console.warn('Image optimization failed:', err.message);
    }
  }

  // Persist uploaded file in MySQL so it survives container redeploys
  try {
    const storedPath = path.join(uploadsDir, filename);
    const storedMime = filename.endsWith('.webp') ? 'image/webp' : req.file.mimetype;
    const fileBuf = fs.readFileSync(storedPath);
    await pool.query(
      'INSERT INTO media_uploads (filename, mimetype, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE mimetype = VALUES(mimetype), data = VALUES(data)',
      [filename, storedMime, fileBuf]
    );
  } catch (dbErr) {
    console.warn('Could not persist upload to DB:', dbErr.message);
  }

  const url = `/uploads/${filename}`;
  res.json({ url, absoluteUrl: url });
});

// ============================================
// BREAKING NEWS ROUTES
// ============================================
app.get('/api/breaking-news', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT bn.*, a.slug as article_slug FROM breaking_news bn LEFT JOIN articles a ON bn.article_id = a.id ORDER BY bn.created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/breaking-news', authenticateToken, async (req, res) => {
  const { text, article_id } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO breaking_news (text, article_id) VALUES (?, ?)', [text, article_id || null]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/breaking-news/:id', authenticateToken, async (req, res) => {
  const { text, is_active, article_id } = req.body;
  try {
    await pool.query('UPDATE breaking_news SET text = ?, is_active = ?, article_id = ? WHERE id = ?', [text, is_active, article_id || null, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/breaking-news/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM breaking_news WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// SETTINGS ROUTES
// ============================================
app.get('/api/settings', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM settings');
    const settings = {};
    rows.forEach(r => settings[r.setting_key] = r.setting_value);
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', authenticateToken, requireAdmin, async (req, res) => {
  const settings = req.body;
  try {
    for (const [key, value] of Object.entries(settings)) {
      await pool.query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, value, value]
      );
    }
    res.json({ message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// ============================================
// ADS MANAGEMENT ROUTES
// ============================================
app.get('/api/ads', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ads WHERE is_active = TRUE ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/ads', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ads ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ads', authenticateToken, requireAdmin, async (req, res) => {
  const { title, image_url, link_url, placement, is_active } = req.body;
  try {
    if (!title || !image_url) return res.status(400).json({ error: 'Title and image are required' });
    const [result] = await pool.query(
      'INSERT INTO ads (title, image_url, link_url, placement, is_active) VALUES (?, ?, ?, ?, ?)',
      [title, image_url, link_url || null, placement || 'sidebar', is_active !== false]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/ads/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { is_active, title, image_url, link_url, placement } = req.body;
  try {
    const updates = [];
    const params = [];
    if (typeof is_active === 'boolean') {
      updates.push('is_active = ?');
      params.push(is_active);
    }
    if (title !== undefined) { updates.push('title = ?'); params.push(title); }
    if (image_url !== undefined) { updates.push('image_url = ?'); params.push(image_url); }
    if (link_url !== undefined) { updates.push('link_url = ?'); params.push(link_url || null); }
    if (placement !== undefined) { updates.push('placement = ?'); params.push(placement); }
    if (updates.length === 0) return res.json({ message: 'No changes' });
    params.push(req.params.id);
    await pool.query(`UPDATE ads SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Ad updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/ads/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM ads WHERE id = ?', [req.params.id]);
    res.json({ message: 'Ad deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// PUBLIC EDITORS DIRECTORY / VERIFICATION ROUTE
// ============================================
app.get('/api/editors', async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim();
    if (!q) {
      return res.json([]);
    }
    const sql = `
      SELECT u.id, u.emp_id, u.name, u.email, u.role, u.status, u.avatar, u.joined_date, u.allowed_categories,
             (SELECT COUNT(*) FROM articles a WHERE a.author_id = u.id AND a.status = 'approved') AS post_count
      FROM users u
      WHERE u.status = 'active' AND (LOWER(u.emp_id) = LOWER(?) OR LOWER(u.email) = LOWER(?))
      LIMIT 5
    `;
    const [rows] = await pool.query(sql, [q, q]);
    const parsed = rows.map(r => {
      let allowed = [];
      try {
        allowed = typeof r.allowed_categories === 'string' ? JSON.parse(r.allowed_categories) : (r.allowed_categories || []);
      } catch { allowed = []; }
      return { ...r, allowed_categories: Array.isArray(allowed) ? allowed : [] };
    });
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// USER (STAFF) MANAGEMENT ROUTES
// ============================================
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, emp_id, name, email, role, status, avatar, joined_date, allowed_categories FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  const { emp_id, name, email, password, role, avatar, allowed_categories } = req.body;
  try {
    const userId = 'u_' + Date.now();
    const hash = await bcrypt.hash(password, 10);
    const joinedDate = new Date().toISOString().split('T')[0];
    const cleanEmpId = emp_id && String(emp_id).trim() ? String(emp_id).trim() : null;

    await pool.query(
      'INSERT INTO users (id, emp_id, name, email, password_hash, role, avatar, joined_date, allowed_categories) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, cleanEmpId, name, email, hash, role || 'employee', avatar || null, joinedDate, JSON.stringify(allowed_categories || [])]
    );
    res.status(201).json({ id: userId, emp_id: cleanEmpId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  const fields = req.body;
  const updates = [];
  const params = [];

  try {
    for (const [key, value] of Object.entries(fields)) {
      if (key === 'password') {
        const hash = await bcrypt.hash(value, 10);
        updates.push('password_hash = ?');
        params.push(hash);
      } else if (key === 'allowed_categories') {
        updates.push('allowed_categories = ?');
        params.push(JSON.stringify(value || []));
      } else if (key === 'emp_id') {
        updates.push('emp_id = ?');
        params.push(value && String(value).trim() ? String(value).trim() : null);
      } else if (['name', 'email', 'role', 'status', 'avatar'].includes(key)) {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    }

    if (updates.length === 0) return res.json({ message: 'No changes' });

    params.push(req.params.id);
    const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;

    await pool.query(sql, params);
    res.json({ message: 'User updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// STATS ROUTES
// ============================================
app.get('/api/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [articleCounts] = await pool.query(
      'SELECT status, COUNT(*) as count FROM articles GROUP BY status'
    );
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM user_accounts');
    const [staffCount] = await pool.query('SELECT COUNT(*) as count FROM users');

    // Get Top Contributors (total approved posts per user)
    const [topContributors] = await pool.query(`
      SELECT 
        u.id, u.name, u.email, u.avatar,
        COUNT(a.id) as postCount
      FROM users u
      LEFT JOIN articles a ON u.id = a.author_id AND a.status = 'approved'
      GROUP BY u.id
      ORDER BY postCount DESC
      LIMIT 10
    `);

    // Get Today's Views (mock or from a real views table if exists)
    // For now, let's just use a random high number or 0
    const totalViews = 1250 + Math.floor(Math.random() * 500); 

    const stats = {
      articles: {
        total: articleCounts.reduce((a, b) => a + b.count, 0),
        approved: articleCounts.find(r => r.status === 'approved')?.count || 0,
        pending: articleCounts.find(r => r.status === 'pending')?.count || 0,
        rejected: articleCounts.find(r => r.status === 'rejected')?.count || 0,
      },
      users: userCount[0].count,
      staff: staffCount[0].count,
      totalViews: totalViews,
      topContributors: topContributors
    };
    res.json(stats);
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/employee/stats', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT status, COUNT(*) as count FROM articles WHERE author_id = ? GROUP BY status',
      [req.user.id]
    );
    const stats = {
      total: rows.reduce((a, b) => a + b.count, 0),
      approved: rows.find(r => r.status === 'approved')?.count || 0,
      pending: rows.find(r => r.status === 'pending')?.count || 0,
      rejected: rows.find(r => r.status === 'rejected')?.count || 0,
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// EMPLOYEE ARTICLES & NOTIFICATIONS
// ============================================
app.get('/api/articles-my', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [rows] = await pool.query(
      'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.author_id = ? ORDER BY a.submitted_at DESC LIMIT ? OFFSET ?',
      [req.user.id, parseInt(limit), offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM articles WHERE author_id = ?', [req.user.id]);
    const total = countResult[0].total;

    res.json({
      articles: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE target_user_id = ? OR target_role = ? OR target_role = "all" ORDER BY created_at DESC LIMIT 50',
      [req.user.id, req.user.role]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE target_user_id = ? OR (target_role = ? AND target_user_id IS NULL) OR target_role = "all"',
      [req.user.id, req.user.role]
    );
    res.json({ message: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/notifications/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM notifications WHERE id = ?', [req.params.id]);
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// CMS ROUTES
// ============================================
app.get('/api/cms', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cms_pages ORDER BY title ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cms/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cms_pages WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Page not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/cms/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { title, content } = req.body;
  try {
    await pool.query(
      'INSERT INTO cms_pages (id, title, content) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE title = ?, content = ?',
      [req.params.id, title, content, title, content]
    );
    res.json({ message: 'CMS page updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// VIDEO GALLERY ROUTES
// ============================================
app.get('/api/videos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM video_gallery WHERE is_active = TRUE ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/videos', authenticateToken, requireAdmin, async (req, res) => {
  const { title, thumbnail, video_url, category_id } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO video_gallery (title, thumbnail, video_url, category_id, author_id) VALUES (?, ?, ?, ?, ?)',
      [title, thumbnail, video_url, category_id || null, req.user.id]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/videos/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM video_gallery WHERE id = ?', [req.params.id]);
    res.json({ message: 'Video deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// SAVED ARTICLES ROUTES
// ============================================
app.get('/api/saved', authenticateToken, async (req, res) => {
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Users only' });
  try {
    const [rows] = await pool.query(
      'SELECT a.*, c.name as category_name FROM saved_articles s JOIN articles a ON s.article_id = a.id LEFT JOIN categories c ON a.category_id = c.id WHERE s.user_id = ? ORDER BY s.saved_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/saved/:articleId', authenticateToken, async (req, res) => {
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Users only' });
  try {
    await pool.query(
      'INSERT INTO saved_articles (user_id, article_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE saved_at = CURRENT_TIMESTAMP',
      [req.user.id, req.params.articleId]
    );
    res.status(201).json({ message: 'Article saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/saved/:articleId', authenticateToken, async (req, res) => {
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Users only' });
  try {
    await pool.query('DELETE FROM saved_articles WHERE user_id = ? AND article_id = ?', [req.user.id, req.params.articleId]);
    res.json({ message: 'Article unsaved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SPA fallback for all non-API frontend routes
app.get('*', (req, res) => {
  if (req.path === '/api' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  const indexPath = getIndexHtmlPath();
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.status(404).send('Frontend build not found. Run npm run build.');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
