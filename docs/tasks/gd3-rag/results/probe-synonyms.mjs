// Embeds job skills the way the app does (name + synonyms joined by '; ') and compares with bare CV skill text.
import { OpenAI } from 'openai';
const redact = (t) => String(t).replace(/sk-[A-Za-z0-9_\-*.]+/g, 'sk-[redacted]');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, maxRetries: 0, timeout: 120_000 });
const cosine = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; } return d / Math.sqrt(x * y); };
// [job skill text as stored (name; synonyms), CV skill text, expected]
const pairs = [
  ['Node.js; Node; NodeJS', 'Node', 'same'],
  ['ReactJS; React; React.js', 'React.js', 'same'],
  ['PostgreSQL; Postgres', 'Postgres', 'same'],
  ['OOP; Object-oriented programming; lập trình hướng đối tượng', 'lập trình hướng đối tượng', 'same'],
  ['Database; cơ sở dữ liệu; SQL', 'cơ sở dữ liệu', 'same'],
  ['Java', 'JavaScript', 'different'],
  ['JavaScript; JS', 'Java', 'different'],
  ['ReactJS; React; React.js', 'PostgreSQL', 'different'],
  ['Node.js; Node; NodeJS', 'Java', 'different'],
];
try {
  const texts = [...new Set(pairs.flatMap(([a, b]) => [a, b]))];
  const r = await client.embeddings.create({ model: 'text-embedding-3-small', input: texts, dimensions: 1536, encoding_format: 'float' });
  const v = new Map(r.data.map((d) => [texts[d.index], d.embedding]));
  for (const [a, b, kind] of pairs) console.log(`${kind.padEnd(9)} ${cosine(v.get(a), v.get(b)).toFixed(3)}  [${a}] ~ [${b}]`);
  console.log('usage:', JSON.stringify(r.usage));
} catch (e) { console.error(redact(`failed: status=${e?.status} message=${e?.message}`)); process.exit(1); }
