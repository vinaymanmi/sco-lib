# Shri Channaveereshwar Online Library (SCO-Library)

**"Your Knowledge, Your Future"**

SCO-Library is a full-stack MERN (MongoDB, Express.js, React.js, Node.js — pure JavaScript & JSX) digital school library designed for students from **Class 1 to Class 10**. Students can browse, search, preview, and download chapter-wise notes, previous question papers, model papers, and important questions without registering or logging in, while school administrators manage everything from a JWT-protected admin dashboard.

---

## Key Features

### Public Student Library (No Login Required)
- **3D Interactive Hero**: Floating 3D books, graduation cap, globe, and pencil powered by Three.js, React Three Fiber, and Drei (with a graceful fallback if WebGL is unavailable).
- **Class 1–10 Digital Shelves**: Dedicated pages for every class (`Class 1` through `Class 10`), dynamically populated from MongoDB.
- **Subject & Category Browsing**: Browse by Subject, Notes, Previous Question Papers, Model Papers, and Important Questions.
- **Google Drive PDF Integration**:
  - In-app PDF preview modal using Google Drive's `/preview` embed.
  - Direct **Open in New Tab** and **Download PDF** actions.
  - View & download counters tracked in MongoDB.
- **Search & Filtering**: Search by material title, class, subject, chapter, or category with sorting (`Newest First` / `Most Popular`) and pagination.
- **About & Contact Pages**: School library information and a real contact form persisted to MongoDB.

### Administrator Portal (JWT Protected)
- **Secure Admin Authentication**: Password hashing via `bcryptjs`, JWT authentication, rate-limited login endpoint, and protected backend APIs.
- **Admin Dashboard**: Live totals for materials, classes, subjects, student views, downloads, and category management.
- **Add / Edit / Delete Materials**:
  - Live Google Drive URL validation and **Pre-Publish Preview** iframe.
  - Optional thumbnail URL or local image upload (`JPG`, `PNG`, `WebP` up to 2 MB).
  - Clear sharing guidance (`Anyone with the link – Viewer`).
- **Manage Subjects & Classes**: Add, edit, and organize subjects per class and customize Class 1–10 metadata without modifying frontend code.

---

## Project Structure

```text
sco-library/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Class, Subject, Category, Material, Admin, Contact
│   ├── middleware/      # JWT protectAdmin, Multer upload, error handlers
│   ├── models/          # Admin, ClassModel, Subject, Category, Material, ContactMessage
│   ├── routes/          # Express route definitions
│   ├── uploads/         # Uploaded thumbnail images
│   ├── utils/           # Google Drive URL parser, defaults initializer, seed scripts
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── animations/  # Framer Motion presets
│   │   ├── assets/
│   │   ├── components/  # Navbar, Footer, Hero3DScene, MaterialCard, PreviewModal, etc.
│   │   ├── context/     # AuthContext
│   │   ├── hooks/       # useDocumentTitle, useDebounce
│   │   ├── layouts/     # PublicLayout, AdminLayout
│   │   ├── pages/       # Public pages + admin/ pages
│   │   ├── sections/    # Homepage feature sections
│   │   ├── services/    # Axios API client & Google Drive URL helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm** v9+
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

---

## Installation & Setup

### 1. Install Dependencies

Open a terminal in `sco-library/` and install packages for both backend and frontend:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```bash
cd ../backend
cp .env.example .env
```

Edit `backend/.env` and set secure values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/sco_library
JWT_SECRET=use_a_long_random_64_character_secret_string_here
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173

# Used only when running `npm run seed:admin`
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@scolibrary.edu.in
ADMIN_PASSWORD=ChooseAStrongPassword123!
```

Create `frontend/.env` from `frontend/.env.example`:

```bash
cd ../frontend
cp .env.example .env
```

`frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Database Setup & Creating the First Administrator Account

Ensure MongoDB is running, then run the admin seed script from `sco-library/backend`:

```bash
cd ../backend
npm run seed:admin
```

This hashes `ADMIN_PASSWORD` with `bcryptjs` and stores the administrator account in MongoDB. (You should change or remove `ADMIN_PASSWORD` from `.env` once seeded, or rotate your password later.)

*(Optional)* Populate initial subjects for Classes 1–10 and clearly marked sample study materials for testing:

```bash
npm run seed:data
```

### 4. Run the Application

Start the backend server (terminal 1, inside `sco-library/backend`):

```bash
npm run dev
```

Start the frontend development server (terminal 2, inside `sco-library/frontend`):

```bash
npm run dev
```

- **Public Library**: `http://localhost:5173`
- **Admin Login**: `http://localhost:5173/admin/login`
- **Backend Health Check**: `http://localhost:5000/api/health`

### 5. Production Build Check

To build the frontend for production:

```bash
cd frontend
npm run build
```

---

## Installing as an Android App / Building an APK

### Option A: Direct Android WebAPK Install (No Play Store Needed)
SCO Lib includes `public/manifest.webmanifest` and `public/sw.js`:
1. Deploy the frontend over **HTTPS** (or open `http://localhost:5173` on desktop Chrome).
2. On page load/refresh, click **Install App Now** in the popup (or in Android Chrome tap **⋮ → Install app**).
3. Android installs SCO Lib directly to the home screen and app drawer as a standalone WebAPK with the SCO Lib app icon.

### Option B: Standalone `.apk` Installer File (Capacitor)
`frontend/capacitor.config.json` is pre-configured (`appId: in.edu.scolibrary.app`, `appName: SCO Lib`):
```bash
cd frontend
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio, go to **Build → Build Bundle(s) / APK(s) → Build APK(s)** to generate `app-debug.apk` or a signed `app-release.apk`.

---

## Google Drive Sharing Instructions for Administrators

1. Upload your PDF study material to Google Drive.
2. Right-click the file → **Share** → **General access** → select **Anyone with the link** and role **Viewer**.
3. Copy the share link (e.g. `https://drive.google.com/file/d/FILE_ID/view`).
4. Paste the link into the **Add Material** form in the Admin Dashboard and click **Preview Link** to verify it loads before publishing.
