// Queues an embedding job for every skill, parsed CV and bank question that has no vector yet — the same
// jobs EmbeddingBackfillService queues — without needing an admin login. Run inside the API container,
// which has DATABASE_URL and REDIS_HOST/REDIS_PORT:
//   docker cp enqueue-missing-embeddings.mjs ats-api:/app/ && docker exec -w /app ats-api node enqueue-missing-embeddings.mjs
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { Queue } = require('bullmq');
const { Client } = require('pg');

const TARGETS = [
  ['skill', 'skills', 'skill_id'],
  ['cv_parsed_data', 'cv_parsed_data', 'id'],
  ['interview_question', 'interview_questions', 'question_id'],
];

const db = new Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const queue = new Queue('embedding', {
  connection: { host: process.env.REDIS_HOST ?? 'redis', port: Number(process.env.REDIS_PORT ?? 6379), password: process.env.REDIS_PASSWORD || undefined },
});
try {
  for (const [target, table, key] of TARGETS) {
    const { rows } = await db.query(`SELECT "${key}" AS id FROM "${table}" WHERE "embedding" IS NULL`);
    for (const { id } of rows) await queue.add('embed', { target, id });
    console.log(`${target}: queued ${rows.length}`);
  }
} finally {
  await queue.close();
  await db.end();
}
