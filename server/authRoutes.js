/**
 * server/authRoutes.js  —  PicBlender Auth Routes
 * Rewritten for Supabase PostgreSQL (uses $1,$2 placeholders)
 *
 * POST /api/register  — creates a new user account
 * POST /api/login     — verifies credentials
 */
'use strict';

const express  = require('express');
const bcrypt   = require('bcrypt');
const pool     = require('./db');
const { validateEmail, validatePassword } = require('./validation');

const router      = express.Router();
const BCRYPT_COST = 12;

/* ── POST /api/register ── */
router.post('/register', async (req, res) => {
  const { email = '', password = '', confirm = '' } = req.body;

  const emailResult = validateEmail(email);
  if (!emailResult.ok)
    return res.status(422).json({ ok: false, field: 'email', error: emailResult.error });

  const passResult = validatePassword(password);
  if (!passResult.ok)
    return res.status(422).json({ ok: false, field: 'password', errors: passResult.errors, error: passResult.errors[0] });

  if (password !== confirm)
    return res.status(422).json({ ok: false, field: 'confirm', error: 'Passwords do not match.' });

  try {
    // Check duplicate — PostgreSQL uses $1 not ?
    const { rows } = await pool.query(
      'SELECT id FROM users WHERE email = $1 LIMIT 1',
      [email.trim().toLowerCase()]
    );
    if (rows.length > 0)
      return res.status(409).json({ ok: false, field: 'email', error: 'An account with this email already exists.' });

    const hash = await bcrypt.hash(password, BCRYPT_COST);

    await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2)',
      [email.trim().toLowerCase(), hash]
    );

    console.log(`[register] ✓ New user: ${email}`);
    return res.status(201).json({ ok: true, message: 'Account created successfully.' });

  } catch (err) {
    console.error('[register] DB error:', err.message);
    return res.status(500).json({ ok: false, error: 'Server error. Please try again.' });
  }
});

/* ── POST /api/login ── */
router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body;

  const emailResult = validateEmail(email);
  if (!emailResult.ok)
    return res.status(422).json({ ok: false, field: 'email', error: emailResult.error });

  const passResult = validatePassword(password);
  if (!passResult.ok)
    return res.status(422).json({ ok: false, field: 'password', errors: passResult.errors, error: passResult.errors[0] });

  try {
    const { rows } = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1 LIMIT 1',
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0)
      return res.status(401).json({ ok: false, error: 'Incorrect email or password.' });

    const match = await bcrypt.compare(password, rows[0].password_hash);
    if (!match)
      return res.status(401).json({ ok: false, error: 'Incorrect email or password.' });

    console.log(`[login] ✓ User signed in: ${email}`);
    return res.status(200).json({ ok: true, message: 'Login successful.' });

  } catch (err) {
    console.error('[login] DB error:', err.message);
    return res.status(500).json({ ok: false, error: 'Server error. Please try again.' });
  }
});

module.exports = router;
