/**
 * server/db.js  —  PicBlender Database Connection
 * Supabase (PostgreSQL) + Render build
 */
'use strict';

const { Pool } = require('pg');
const fs       = require('fs');
const path     = require('path');

const isProduction = process.env.NODE_ENV === 'production';

// ── Production: use DATABASE_URL from Render environment ──────
// ── Local dev: use .env file ──────────────────────────────────
const pool = new Pool({
  connectionString : process.env.DATABASE_URL,
  ssl              : isProduction ? { rejectUnauthorized: false } : false,
  max              : 5,
});

pool.connect()
  .then(client => {
    console.log('[db.js] ✓ Connected to Supabase PostgreSQL');
    client.release();
  })
  .catch(err => {
    console.error('[db.js] ✗ Supabase connection failed:', err.message);
    console.error('[db.js] Make sure DATABASE_URL is set in Render Environment Variables.');
    process.exit(1);
  });

module.exports = pool;
