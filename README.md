# JustInTime International Website

A professional freight forwarding website with contact form and email notifications.

## Stack
- **Frontend**: Pure HTML, CSS, JavaScript (no framework needed)
- **Backend**: Node.js + Express
- **Email**: Nodemailer (works with Gmail, Outlook, any SMTP)

## Project Structure
```
freight-site/
├── index.html       ← Main website
├── style.css        ← All styles
├── script.js        ← Frontend JS
├── server.js        ← Node.js backend
├── package.json
├── .env.example     ← Copy to .env and fill in
└── .gitignore
```

---

## 1. Local Setup

### Prerequisites
- Node.js 18+ installed ([nodejs.org](https://nodejs.org))

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your email credentials

# 3. Start the server
npm start
# or for development with auto-reload:
npm run dev

# 4. Open in browser
# http://localhost:3000
```

---

## 2. Email Configuration (Gmail)

1. Go to [Google Account Settings](https://myaccount.google.com)
2. Security → 2-Step Verification → Enable it
3. Security → App Passwords → Create one for "Mail"
4. Copy the 16-character password into `SMTP_PASS` in your `.env`

---

## 3. Hosting Options

### Option A — Railway (Easiest, Free tier available)
1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variables in Railway dashboard
4. Railway gives you a public URL automatically

### Option B — Render (Free tier, good for small sites)
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service → Connect repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in Render dashboard

### Option C — DigitalOcean App Platform
1. Push to GitHub
2. DigitalOcean → Apps → Create App → GitHub source
3. Set environment variables
4. Deploy

### Option D — VPS (most control)
```bash
# On your server (Ubuntu):
sudo apt update && sudo apt install nodejs npm nginx -y
git clone your-repo
cd freight-site && npm install
# Set up .env
# Use PM2 to keep it running:
npm install -g pm2
pm2 start server.js --name justintime
pm2 startup && pm2 save
# Configure Nginx as reverse proxy to port 3000
```

---

## 4. Custom Domain
After deploying to any platform above:
1. Buy a domain (GoDaddy, Namecheap, Google Domains)
2. Point your domain's DNS to your hosting provider
3. Enable HTTPS (Railway/Render do this automatically)

---

## 5. Customizations Before Launch

Edit `index.html`:
- Replace **JustInTime International** with your company name
- Replace **JI** logo mark with your initials or logo
- Update the phone number: `+91 99999 99999`
- Update the email: `info@justintimeinternational.com`
- Update the address if needed

Edit `.env`:
- Set your real SMTP credentials
- Set `NOTIFY_EMAIL` to the email where you want to receive enquiries

---

## 6. SEO Tips
- Update `<title>` and `<meta name="description">` in `index.html` with your real business name
- Add your business to Google My Business
- Submit your sitemap to Google Search Console once live
