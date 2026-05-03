# Contract Intelligence & Automation System

A professional Black & White enterprise contract management system with automated IST-based expiry notifications.

---

## Project Structure

```
contract-intelligence/
├── backend/
│   ├── server.js          # Express API + node-cron + nodemailer
│   ├── EmailTemplate.js   # High-end HTML email generator
│   ├── contracts.json     # Auto-created on first run (seed data included)
│   └── package.json
└── frontend/
    ├── src/
│   ├── App.jsx        # Main React UI with Tab switching & Analytics
│   └── App.css        # Enterprise B&W CSS with Dark/Light mode
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure SMTP** (edit `server.js` or use environment variables):

```bash
# Option A: Environment variables (recommended)
SMTP_HOST=smtp.gmail.com \
SMTP_PORT=587 \
SMTP_USER=your-email@gmail.com \
SMTP_PASS=your-app-password \
node server.js

# Option B: Edit server.js directly
# Find the transporter config and update credentials
```

**For Gmail:** Enable 2FA → Go to Google Account → Security → App Passwords → Create one for "Mail".

```bash
node server.js
# Server starts at http://localhost:3001
# Cron runs daily at 09:00 AM IST automatically
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### 3. Login

- **Username:** `admin`
- **Password:** `admin123`

---

## Features

### Frontend
- **Analytics Tab:** 4 KPI cards (Total, Active, Expiring in 30 Days, Action Required) + 6-month expiry trend bar chart
- **Contract Manager Tab:** Searchable/filterable table with contract name, vendor, email, IST expiry date, status badges, notifications sent
- **Dark / Light Mode:** Toggle in top nav bar; preference persisted in localStorage
- **Admin Session:** Login state stored in localStorage; all contract data fetched from backend

### Backend
- **Timezone:** All date math uses `luxon` with `Asia/Kolkata` timezone — correct even if server clock is UTC
- **Cron Engine:** `node-cron` fires daily at 09:00 AM IST (`{ timezone: 'Asia/Kolkata' }`)
- **Email Logic:** Sends HTML emails at 30-day, 7-day, and 1-day intervals; tracks `notified[]` per contract to avoid duplicates
- **Storage:** Local `contracts.json` auto-seeded with 8 realistic sample contracts
- **Security:** Hardcoded admin credentials (`admin` / `admin123`)

### Email Template
- Legal/banking aesthetic with inline CSS (email-client compatible)
- Colour-coded urgency (red = 1 day, amber = 7 days, green = 30 days)
- Shows: contract name, vendor, email, category, value, IST expiry date, days remaining
- Unique reference ID per email, IST timestamp in header

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/contracts` | List all contracts (with computed status) |
| POST | `/api/contracts` | Add a contract |
| PUT | `/api/contracts/:id` | Update a contract |
| DELETE | `/api/contracts/:id` | Delete a contract |
| GET | `/api/analytics` | KPI + monthly trend data |
| POST | `/api/cron/trigger` | Manually trigger daily email check |

---

## Status Logic

| Status | Condition |
|--------|-----------|
| Active | > 30 days remaining |
| Expiring Soon | 8–30 days remaining |
| Critical | 0–7 days remaining |
| Expired | Past expiry date |

---

## Troubleshooting

**Backend won't start:**
```bash
npm install  # Make sure dependencies are installed
```

**Emails not sending:**
- Check SMTP credentials in server.js
- For Gmail: Use App Password (not your regular password)
- Test manually: `POST http://localhost:3001/api/cron/trigger`

**Frontend can't reach backend:**
- Ensure backend is running on port 3001
- Check browser console for CORS errors
- Both should run simultaneously in separate terminals
