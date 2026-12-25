# K POS — Bilingual Multi-Tenant Cloud & Offline-Resilient POS System

A next-level, animated **Point of Sale (POS) SaaS platform** built for **2,000+ Sri Lankan shops** using **Next.js 15, TypeScript, Tailwind CSS, Framer Motion, Recharts, and MongoDB Atlas**.

Supports **English & Sinhala (සිංහල)** across the entire app.

---

## Features Included (Combined from Both POS Systems)

### Cloud & Mobile POS Features
- Mobile, tablet, and desktop responsive UI
- Ultra-fast counter billing & barcode scanner support
- Cash on Delivery (COD) order tracking (`PENDING_COD` → `DELIVERED`)
- Multi-staff accounts & role-based access (`OWNER`, `MANAGER`, `CASHIER`)
- Daily, weekly, monthly, and 90-day analytics charts

### Offline-Resilient & Local Retail Features
- **Offline Checkout Auto-Queue** — keeps billing if internet drops and auto-syncs to MongoDB when back online
- **Customer Credit (Khata) Book** — digital credit balances, limits, repayments, and loyalty points
- **Suppliers & GRN Stock-In** — automatically increments inventory and updates cost prices
- **Expenses Tracker** — calculates true **Net Profit** (`Gross Profit - Expenses`)
- **Day-End Z-Report** & CSV export
- **58mm / 80mm Thermal Receipt Printing** with custom header/footer & VAT %

### Super Admin SaaS Control Panel (`/admin`)
- Total revenue & monthly revenue dashboard + 6-month chart
- Approve / activate / extend (`+30 Days`) / suspend / delete shops
- Payment verification queue (bank transfer ref numbers) — approving automatically activates & extends the shop
- Live editable **Bank Details** & **Subscription Pricing** (no code edits needed!)

---

## Deployment Guide (GitHub + Vercel + MongoDB Atlas)

### 1. MongoDB Atlas Setup
1. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` so Vercel serverless functions can connect.
2. Copy your MongoDB connection string:
   ```
   mongodb+srv://<username>:<ENCODED_PASSWORD>@cluster0.cn765xk.mongodb.net/kpos?retryWrites=true&w=majority&appName=Cluster0
   ```
   **IMPORTANT:** If your password contains `#` characters, URL-encode each `#` as `%23` (e.g., `#####` becomes `%23%23%23%23%23`).

### 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial K POS release"
git branch -M main
git remote add origin https://github.com/<your-username>/k-pos.git
git push -u origin main
```

### 3. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your `k-pos` GitHub repo.
2. Add these **Environment Variables** in Vercel:
   - `MONGODB_URI` = your URL-encoded MongoDB Atlas URI
   - `JWT_SECRET` = any strong random 64-character secret string
   - `SUPER_ADMIN_USERNAME` = `kasunranmal`
   - `SUPER_ADMIN_PASSWORD` = your secure Super Admin password
   - `SEED_SECRET` = any secret token (e.g., `kpos-initial-seed-2026`)
3. Click **Deploy**.

### 4. Initialize Super Admin Account (One-Time)
After your Vercel site is live, send one POST request to create your Super Admin account in MongoDB:
```bash
curl -X POST https://<your-site>.vercel.app/api/seed \
  -H "x-seed-secret: kpos-initial-seed-2026"
```
Now visit `https://<your-site>.vercel.app/login`, sign in as `kasunranmal`, go to **Bank Details & Pricing** inside `/admin`, and enter your real bank details!

---

## Security Notice
- Never commit `.env` or `.env.local` to GitHub.
- If you previously shared a database or admin password in chat, rotate it in MongoDB Atlas and Vercel environment variables before going live with paying shops.
