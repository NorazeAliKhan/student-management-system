import crypto from 'node:crypto';
import {
  createSessionToken,
  parseRequestBody,
  setSessionCookie
} from '../lib/session.js';

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword || !process.env.SESSION_SECRET) {
    return res.status(500).json({
      error: 'Server authentication environment variables are not configured.'
    });
  }

  const { email, password } = parseRequestBody(req);
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const expectedEmail = adminEmail.trim().toLowerCase();
  const providedPassword = typeof password === 'string' ? password : '';

  const emailMatches = safeEqual(normalizedEmail, expectedEmail);
  const passwordMatches = safeEqual(providedPassword, adminPassword);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createSessionToken(adminEmail.trim());
  setSessionCookie(req, res, token);

  return res.status(200).json({
    success: true,
    email: adminEmail.trim()
  });
}
