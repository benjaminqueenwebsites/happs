#!/usr/bin/env node
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await webcrypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derived = await webcrypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return {
    saltHex: toHex(salt),
    hashHex: toHex(new Uint8Array(derived))
  };
}

function sqlEscape(val) {
  return String(val).replace(/'/g, "''");
}

async function main() {
  const args = parseArgs(process.argv);
  const email = (args.email || '').trim().toLowerCase();
  const name = (args.name || 'Owner').trim();
  const password = args.password || '';
  const businessSlug = (args.business || 'happs').trim().toLowerCase();
  const isRemote = Boolean(args.remote);
  const isLocal = Boolean(args.local);

  if (!email || !password || password.length < 10) {
    console.error('Usage: node scripts/create-owner.mjs --email <email> --name "<Name>" --password "<min 10 chars>" [--business happs] [--local | --remote]');
    process.exit(1);
  }

  const { saltHex, hashHex } = await hashPassword(password);
  const userId = `usr_${webcrypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

  const sql = `
INSERT INTO users (id, business_id, email, name, role, password_hash, password_salt, is_active)
SELECT '${sqlEscape(userId)}', id, '${sqlEscape(email)}', '${sqlEscape(name)}',
       'owner', '${sqlEscape(hashHex)}', '${sqlEscape(saltHex)}', 1
FROM businesses
WHERE slug = '${sqlEscape(businessSlug)}'
ON CONFLICT(email) DO UPDATE SET
  name = excluded.name,
  password_hash = excluded.password_hash,
  password_salt = excluded.password_salt,
  is_active = 1;
`.trim();

  if (!isLocal && !isRemote) {
    console.log('\nRun the following SQL against your D1 database:\n');
    console.log(sql);
    console.log('\nOr re-run with --local or --remote to execute via Wrangler.\n');
    return;
  }

  const tmpFile = join(tmpdir(), `create-owner-${Date.now()}.sql`);
  writeFileSync(tmpFile, sql, { encoding: 'utf8', mode: 0o600 });
  try {
    const modeFlag = isRemote ? '--remote' : '--local';
    execFileSync('npx', ['wrangler', 'd1', 'execute', 'happs-cms-db', modeFlag, '--file', tmpFile], {
      stdio: 'inherit'
    });
    console.log(`\nOwner account configured in ${isRemote ? 'remote' : 'local'} D1 for ${email}.`);
  } finally {
    try { unlinkSync(tmpFile); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
