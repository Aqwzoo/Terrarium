export const HAS_SUBTLE = typeof crypto !== 'undefined' && Boolean(crypto.subtle);

const COMMON_PROSE = new Set([
  'the','and','for','that','with','this','from','have','was','were','are','but',
  'not','you','your','can','will','our','about','into','when','what','they','them','very','just'
]);

const SECRET_RULES = [
  { name: 'API_KEY', rx: /\b(?:sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[baprs]-[A-Za-z0-9-]{20,}|AKIA[0-9A-Z]{16})\b/ },
  { name: 'PRIVATE_KEY_BLOCK', rx: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ }
];

const HEALTH_RX = /\b(?:my (?:mom|dad|mother|father|sister|brother|friend|partner|spouse|son|daughter|grandma|grandpa)|colleague|coworker|roommate)\b.{0,50}\b(?:diagnosis|diagnosed|prescription|biopsy|chemo|mri|hospitalized|hospital|surgery|blood test|cancer|diabetes|medication)\b/i;

function sync256(input) {
  const s = String(input ?? '');
  const seeds = [0x811c9dc5, 0x1b873593, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f, 0x165667b1, 0x9e3779b9, 0x7f4a7c15];
  return seeds.map((sd, lane) => {
    let h = sd ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) + (lane + 1) * 31;
      h = Math.imul(h, 16777619);
      h ^= h >>> 13;
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }).join('');
}

const bytesToHex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const bytesToB64 = (buf) => {
  const u = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < u.length; i++) bin += String.fromCharCode(u[i]);
  return btoa(bin);
};
const b64ToBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export async function digest(text, forceAlgo) {
  const raw = String(text ?? '');
  if (forceAlgo === 'SYNC-256' || !HAS_SUBTLE) {
    return { algo: 'SYNC-256', hex: sync256(raw) };
  }
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return { algo: 'SHA-256', hex: bytesToHex(buf) };
  } catch {
    return { algo: 'SYNC-256', hex: sync256(raw) };
  }
}

export async function hashPasscode(pass) {
  const res = await digest('terrarium-gate-v1::' + String(pass ?? ''));
  return res.hex;
}

export function shannonEntropy(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  if (!bytes.length) return 0;
  const freq = new Uint32Array(256);
  for (const b of bytes) freq[b]++;
  let h = 0;
  for (const count of freq) {
    if (!count) continue;
    const p = count / bytes.length;
    h -= p * Math.log2(p);
  }
  return h;
}

export function detectMagicBytes(buffer) {
  const u = new Uint8Array(buffer.slice(0, 16));
  const hex = Array.from(u, (x) => x.toString(16).padStart(2, '0')).join(' ');
  let fmt = 'Plaintext / Unknown';
  if (u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4e && u[3] === 0x47) fmt = 'PNG Image';
  else if (u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) fmt = 'JPEG Image';
  else if (u[0] === 0x47 && u[1] === 0x49 && u[2] === 0x46) fmt = 'GIF Image';
  else if (u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46) fmt = 'PDF Document';
  else if (u[0] === 0x50 && u[1] === 0x4b && u[2] === 0x03 && u[3] === 0x04) fmt = 'ZIP / Office Container';
  else if (u[0] === 0x52 && u[1] === 0x49 && u[2] === 0x46 && u[3] === 0x46 && u[8] === 0x57 && u[9] === 0x41) fmt = 'WAV Audio';
  else if (u[0] === 0x7f && u[1] === 0x45 && u[2] === 0x4c && u[3] === 0x46) fmt = 'ELF Executable';
  return { fmt, hex };
}

async function deriveKey(passphrase, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptSpacePayload(obj, passphrase) {
  if (!HAS_SUBTLE) throw new Error('AES-256-GCM requires HTTPS (GitHub Pages) or localhost.');
  if (!passphrase || passphrase.length < 4) throw new Error('Use a passphrase of at least 4 characters.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({
    schema: 'terrarium-e2ee-space-v1',
    cipher: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256-100k',
    salt: bytesToB64(salt),
    iv: bytesToB64(iv),
    ciphertext: bytesToB64(ct)
  }, null, 2);
}

export async function decryptSpacePayload(envelopeJson, passphrase) {
  if (!HAS_SUBTLE) throw new Error('AES-256-GCM requires HTTPS (GitHub Pages) or localhost.');
  const env = JSON.parse(String(envelopeJson || ''));
  if (env.schema !== 'terrarium-e2ee-space-v1') throw new Error('Not a Terrarium E2EE Space bundle.');
  const key = await deriveKey(passphrase, b64ToBytes(env.salt));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(env.iv) }, key, b64ToBytes(env.ciphertext));
  return JSON.parse(new TextDecoder().decode(plain));
}

function looksLikeSeedPhrase(raw) {
  if (/\b(?:seed phrase|recovery phrase|mnemonic)\b\s*[:=-]?\s*(?:[a-z]{3,8}\s+){11,23}[a-z]{3,8}/i.test(raw)) return true;
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!/^[a-z]+(?: [a-z]+){11}(?: (?:[a-z]+(?: [a-z]+){11}))?$/.test(t)) continue;
    const words = t.split(' ');
    if (words.length !== 12 && words.length !== 24) continue;
    const proseHits = words.filter((w) => COMMON_PROSE.has(w)).length;
    if (proseHits <= 1 && new Set(words).size >= words.length - 1) return true;
  }
  return false;
}

export function inspectSafety(text, excludedTerms = []) {
  const raw = String(text || '');
  for (const rule of SECRET_RULES) {
    if (rule.rx.test(raw)) return { blocked: true, reason: rule.name, healthQuarantine: false };
  }
  if (looksLikeSeedPhrase(raw)) return { blocked: true, reason: 'RECOVERY_SEED_PHRASE', healthQuarantine: false };
  const lower = raw.toLowerCase();
  for (const term of excludedTerms) {
    const clean = String(term || '').trim().toLowerCase();
    if (clean && lower.includes(clean)) return { blocked: true, reason: 'EXCLUDED:' + clean, healthQuarantine: false };
  }
  return { blocked: false, reason: null, healthQuarantine: HEALTH_RX.test(raw) };
}

export function scrubSecretText(detail) {
  return String(detail || '').replace(/\b(?:sk-|AIza|ghp_|github_pat_|xox[baprs]-|AKIA)[A-Za-z0-9_-]+/g, '[REDACTED]');
}
