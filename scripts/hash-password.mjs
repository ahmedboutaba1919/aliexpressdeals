/**
 * scripts/hash-password.mjs — Génère une empreinte scrypt sécurisée + SESSION_SECRET
 * à copier dans les variables d'environnement Vercel.
 *
 * Usage :
 *   node scripts/hash-password.mjs "VotreMotDePasseFort"
 */

import crypto from 'node:crypto';

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Usage: node scripts/hash-password.mjs "VotreMotDePasseFort" (min. 8 caractères)');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(password, salt, 64).toString('hex');
const hash = `scrypt:${salt}:${derived}`;
const sessionSecret = crypto.randomBytes(32).toString('hex');

console.log('\n=== VARIABLES À CONFIGURER DANS VERCEL ===\n');
console.log('ADMIN_USERNAME      = (votre pseudo choisi)');
console.log(`ADMIN_PASSWORD_HASH = ${hash}`);
console.log(`SESSION_SECRET      = ${sessionSecret}`);
console.log('\nCollez-les dans : Vercel -> Votre Projet -> Settings -> Environment Variables\n');
