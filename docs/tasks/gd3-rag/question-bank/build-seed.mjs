// Builds libs/backend/database/prisma/seed_interview_questions.sql from the reviewed *.json files here.
//   node docs/tasks/gd3-rag/question-bank/build-seed.mjs
// Ids are md5(topic name|text) so re-running the SQL updates text/points instead of duplicating rows.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../../../libs/backend/database/prisma/seed_interview_questions.sql');
const TOPICS = [
  ['react-js', 'React.js'],
  ['nodejs-nestjs', 'Node.js & NestJS'],
  ['sql-database-design', 'SQL & Database Design'],
  ['data-structures-algorithms', 'Data Structures & Algorithms'],
  ['system-design', 'System Design'],
];
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

const lines = [
  '-- Seed data cho bảng interview_questions (ngân hàng câu hỏi GĐ3).',
  '-- Sinh bởi docs/tasks/gd3-rag/question-bank/build-seed.mjs từ các file *.json đã duyệt; không sửa tay.',
  '-- Cần 5 interview_topics có sẵn (tìm theo tên). Chạy lại được: trùng id thì cập nhật nội dung.',
  '-- Sau khi nạp: POST /api/embeddings/backfill để tạo embedding.',
  'BEGIN;',
];
for (const [file, topic] of TOPICS) {
  const items = JSON.parse(readFileSync(path.join(HERE, `${file}.json`), 'utf8'));
  lines.push(`-- ${topic}: ${items.length} câu`);
  for (const it of items) {
    const key = q(`${topic}|${it.questionText}`);
    lines.push(
      `INSERT INTO interview_questions (question_id, topic_id, difficulty, question_text, expected_points, updated_at)\n` +
        `SELECT md5(${key})::uuid::text, topic_id, ${q(it.difficulty)}, ${q(it.questionText)}, ${q(JSON.stringify(it.expectedPoints))}::jsonb, CURRENT_TIMESTAMP\n` +
        `FROM interview_topics WHERE name = ${q(topic)}\n` +
        `ON CONFLICT (question_id) DO UPDATE SET question_text = EXCLUDED.question_text, expected_points = EXCLUDED.expected_points, updated_at = CURRENT_TIMESTAMP;`,
    );
  }
}
lines.push(
  `DO $$ BEGIN IF (SELECT count(DISTINCT name) FROM interview_topics WHERE name IN (${TOPICS.map(([, t]) => q(t)).join(', ')})) <> ${TOPICS.length}`,
  `THEN RAISE EXCEPTION 'Thiếu interview_topics: cần đủ ${TOPICS.length} topic'; END IF; END $$;`,
  'COMMIT;',
);
writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`Wrote ${OUT}`);
