// JustInTime International — Backend Server
// Node.js + Express
// Handles contact form submissions and sends email notifications

import express from 'express';
import nodemailer from 'nodemailer';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARE ============
app.use(express.json({ limit: '10kb' }));
app.use(express.static(join(__dirname, '.')));

// Rate limit: max 5 submissions per 15 min per IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many requests. Please try again later.' },
});

// ============ EMAIL SETUP ============
// Uses SMTP credentials from .env
// Supports Gmail, Outlook, or any SMTP provider
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ============ INPUT SANITIZER ============
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim().slice(0, 500);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============ CONTACT API ============
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, company, email, phone, service, route, message } = req.body;

  // Validate required fields
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const safe = {
    name: sanitize(name),
    company: sanitize(company),
    email: sanitize(email),
    phone: sanitize(phone),
    service: sanitize(service),
    route: sanitize(route),
    message: sanitize(message),
  };

  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  // Email to business owner
  const notifyMail = {
    from: `"JustInTime Enquiry" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
    subject: `New Freight Enquiry from ${safe.name}${safe.company ? ' — ' + safe.company : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 8px;">
        <div style="background: #0a1f3d; padding: 24px; border-radius: 8px 8px 0 0; margin-bottom: 24px;">
          <h1 style="color: #e8a020; margin: 0; font-size: 20px;">New Freight Enquiry</h1>
          <p style="color: #7a9bbf; margin: 4px 0 0; font-size: 14px;">${timestamp} (IST)</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 0 0 8px 8px; overflow: hidden;">
          ${row('Name', safe.name)}
          ${row('Company', safe.company || '—')}
          ${row('Email', `<a href="mailto:${safe.email}">${safe.email}</a>`)}
          ${row('Phone', safe.phone || '—')}
          ${row('Service', safe.service || '—')}
          ${row('Route', safe.route || '—')}
          ${row('Message', safe.message || '—', true)}
        </table>
        <p style="font-size: 12px; color: #888; margin-top: 16px; text-align: center;">JustInTime International — Contact Form</p>
      </div>
    `,
  };

  // Auto-reply to sender
  const autoReply = {
    from: `"JustInTime International" <${process.env.SMTP_USER}>`,
    to: safe.email,
    subject: 'We received your enquiry — JustInTime International',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px;">
        <div style="background: #0a1f3d; padding: 28px 28px 20px; border-radius: 10px 10px 0 0;">
          <h2 style="color: #e8a020; margin: 0 0 4px;">Thank you, ${safe.name}!</h2>
          <p style="color: #7a9bbf; margin: 0; font-size: 15px;">We've received your enquiry.</p>
        </div>
        <div style="background: #f8fafc; padding: 28px; border-radius: 0 0 10px 10px; border: 1px solid #e0e8f0; border-top: none;">
          <p style="color: #333; line-height: 1.7;">Our team will review your shipment requirements and get back to you within <strong>24 hours</strong> with a competitive quote.</p>
          ${safe.service ? `<p style="color: #555;">Service requested: <strong>${safe.service}</strong></p>` : ''}
          <hr style="border: none; border-top: 1px solid #e0e8f0; margin: 20px 0;" />
          <p style="color: #555; font-size: 14px;">In the meantime, feel free to reach us directly:</p>
          <p style="color: #555; font-size: 14px;">📧 <a href="mailto:justintime.inc@gmail.com" style="color: #1a6bbf;">justintime.inc@gmail.com</a></p>
          <p style="color: #555; font-size: 14px;">📞 +91 99999 99999</p>
          <br/>
          <p style="color: #999; font-size: 13px;">— The JustInTime International Team<br/>Mumbai, India</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(notifyMail);
    await transporter.sendMail(autoReply);
    console.log(`[${timestamp}] Enquiry from ${safe.name} <${safe.email}>`);
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Mail error:', err.message);
    // Still save to console if mail fails; in production use a DB fallback
    console.log('FALLBACK — Enquiry data:', JSON.stringify(safe, null, 2));
    return res.status(500).json({ error: 'Failed to send email.' });
  }
});

function row(label, value, tall = false) {
  return `
    <tr style="border-bottom: 1px solid #f0f4f8;">
      <td style="padding: 12px 16px; font-weight: bold; font-size: 13px; color: #555; width: 130px; vertical-align: top;">${label}</td>
      <td style="padding: 12px 16px; font-size: 14px; color: #222; ${tall ? 'white-space: pre-wrap;' : ''}">${value}</td>
    </tr>
  `;
}

// ============ HEALTH CHECK ============
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Catch-all: serve index.html for client-side routing
app.get('*', (_, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

// ============ START ============
app.listen(PORT, () => {
  console.log(`JustInTime International server running on http://localhost:${PORT}`);
});
