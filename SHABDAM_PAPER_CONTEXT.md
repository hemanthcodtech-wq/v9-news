# Shabdam Paper - Project Blueprint & Extraction Context

> **Project Name:** Shabdam Paper  
> **Source Project:** Balagam TV (`c:\Users\mdmuz\OneDrive\Documents\websites\balagamtv`)  
> **Target Project Directory:** `c:\Users\mdmuz\OneDrive\Documents\websites\shabdampaper` (or `shabdam-paper`)  
> **Target Cloud Infrastructure:** AWS (Amazon Web Services) — S3 for high-speed PDF & media storage, plus backend details to be configured.

---

## 1. Project Objective & Scope

Create a dedicated, lightning-fast digital **E-Paper Newspaper Portal** with:
1. **Universal E-Paper Reader**: 
   - Supports any PDF size and aspect ratio (Broadsheet, Tabloid, Berliner, A4, custom print sizes).
   - Zero-lag canvas rendering via `pdfjs-dist` (using Web Workers and `cmaps`).
   - Newspaper article clipping tool with social sharing (WhatsApp / download).
   - Page thumbnail scroller, zoom in/out, page jump, and calendar date archives.
2. **Admin Panel**:
   - **E-Paper Management**: Upload raw PDF editions, automatic page count detection, thumbnail assignment, edition date & name management.
   - **Staff / Employee Management**: Employee accounts, role-based access (`admin` vs `editor` / `uploader`), active/inactive status.

*All unrelated modules from Balagam TV (breaking news, general news articles, video/TV broadcast galleries, bookmarks, public reader comments) are excluded.*

---

## 2. Core Modules to Extract from Balagam TV

### A. Frontend Components & Helpers (located in `src/App.tsx` and `src/components/`)
- **`PDFPageRenderer`** (`src/App.tsx: L5908-L6190`):
  - High-performance canvas renderer using `pdfjsLib`.
  - Handles custom scales, device pixel ratios (retina display sharpness), and smooth touch/pinch interactions.
  - Supports modal zoom / magnifier view.
- **`EPaperPage`** (`src/App.tsx: L6190-L6500`):
  - Main viewer view: top edition toolbar, bottom page strip, zoom controllers, date filter/calendar archive.
  - Clipping engine: select region on the canvas $\rightarrow$ crop $\rightarrow$ branded/direct download or share.
- **`ClippingOverlay.tsx`** (`src/components/ClippingOverlay.tsx`):
  - Interactive crop-box overlay (handles dragging, resizing handles, coordinates relative to canvas).
- **`AdminEPaper`** (`src/App.tsx: L2832-L3150`):
  - Editions list with pagination, search, and date filters.
  - Upload modal: direct PDF file upload (`pdfjsLib.getDocument` checks `numPages` instantly).
  - Edit/Delete edition actions.
- **`AdminEmployees` / Staff Management** (`src/App.tsx`):
  - Employee list table: Name, Email, Role, Status, Creation Date.
  - Add / Edit employee modal with password hashing and role assignments.
- **Admin Layout & Sidebar**:
  - Simplified sidebar containing only:
    - 📰 **E-Paper Editions**
    - 👥 **Staff / Employees**
    - ⚙️ **Settings / Profile**
    - 🚪 **Logout**

### B. Core Dependencies (`package.json`)
```json
{
  "dependencies": {
    "pdfjs-dist": "^4.10.38",
    "pdf-lib": "^1.17.1",
    "lucide-react": "^0.546.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.13.2",
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.5.0",
    "axios": "^1.7.9"
  }
}
```

---

## 3. Database Schema Requirements (AWS / MySQL / PostgreSQL)

Only 2 primary tables are required for Shabdam Paper:

### 1. `epaper_editions`
```sql
CREATE TABLE IF NOT EXISTS epaper_editions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,              -- e.g. "Main Edition", "Hyderabad City"
    image TEXT,                              -- Cover page thumbnail URL (AWS S3)
    edition_date DATE NOT NULL,              -- Date of the newspaper
    pages INT DEFAULT 1,                     -- Total number of pages
    pdf_url TEXT NOT NULL,                   -- S3 URL to the full PDF
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (edition_date)
);
```

### 2. `users` (Admin & Staff)
```sql
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    joined_date DATE NOT NULL,
    avatar TEXT
);
```

---

## 4. AWS Integration Architecture (To be detailed in new session)

- **Amazon S3**:
  - Bucket: e.g. `shabdam-epaper-storage`
  - Folder structure:
    - `/editions/YYYY/MM/DD/edition_filename.pdf`
    - `/thumbnails/YYYY/MM/DD/cover.jpg`
    - `/clips/clip_UUID.jpg`
  - CORS policy configured to allow canvas rendering from the frontend domain (`Access-Control-Allow-Origin: *`).
- **Backend / API**:
  - Secure pre-signed URL uploads for direct S3 upload of large PDF files, or Node.js/Express API running on AWS (EC2 / ECS / Lambda).

---

## 5. Next Steps Checklist (When opening new workspace)

- [ ] Create folder: `c:\Users\mdmuz\OneDrive\Documents\websites\shabdampaper`
- [ ] Initialize project with Vite + React + Tailwind + TypeScript.
- [ ] Install PDF dependencies (`pdfjs-dist`, `pdf-lib`, `lucide-react`).
- [ ] Copy `ClippingOverlay.tsx` and configure PDF worker in `main.tsx`.
- [ ] Port `PDFPageRenderer`, `EPaperPage`, and `AdminEPaper` into clean, separated component files (e.g. `src/pages/Epaper.tsx`, `src/pages/AdminEpaper.tsx`).
- [ ] Port `AdminEmployees.tsx` and `AuthContext.tsx`.
- [ ] Configure AWS credentials / S3 upload endpoint as per client details.
