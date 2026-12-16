// Adds to the demo dataset what the report screenshots need and seed-demo.mjs does not cover: interview topics
// with the question bank, one mock interview in progress, one finished, and two scorecards. Demo stack only.
import { readFile } from 'node:fs/promises';
import { appId, demoId } from '../../manual-testing-gd1-gd4/demo/data.mjs';
import { sql } from '../../manual-testing-gd1-gd4/record/lib.mjs';

const root = new URL('../../../../', import.meta.url);
const TOPICS = ['React.js', 'Node.js & NestJS', 'SQL & Database Design', 'System Design', 'Data Structures & Algorithms'];
for (const name of TOPICS) {
  await sql('INSERT INTO interview_topics (topic_id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING', [demoId(`topic:${name}`), name]);
}
await sql(await readFile(new URL('libs/backend/database/prisma/seed_interview_questions.sql', root), 'utf8'));

const [{ candidate_id: candidate }] = await sql('SELECT candidate_id FROM applications WHERE application_id = $1', [appId('ducanh', 'backend')]);
// The level "medium" draws 2 easy, 5 medium and 3 hard questions.
const bank = async (topic) => {
  const pick = (d, n) => sql(`SELECT question_id, question_text, difficulty, expected_points FROM interview_questions q
    JOIN interview_topics t USING (topic_id) WHERE t.name = $1 AND q.difficulty::text = $2 ORDER BY question_id LIMIT $3`, [topic, d, n]);
  return [...(await pick('easy', 2)), ...(await pick('medium', 5)), ...(await pick('hard', 3))];
};
async function session(key, topic, status, answered) {
  const id = demoId(`mock:${key}`);
  await sql(`INSERT INTO interview_sessions (session_id, candidate_id, topic_id, difficulty_level, status, started_at)
    VALUES ($1, $2, $3, 'medium', $4::interview_status, (now() AT TIME ZONE 'UTC') - interval '20 minutes') ON CONFLICT DO NOTHING`,
  [id, candidate, demoId(`topic:${topic}`), status]);
  const questions = await bank(topic);
  for (const [i, q] of questions.entries()) {
    const a = answered[i];
    await sql(`INSERT INTO interview_qnas (qna_id, session_id, order_index, difficulty, question_text, expected_points, answer_text,
      correctness_score, feedback, source, bank_question_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'bank',$10) ON CONFLICT DO NOTHING`,
    [demoId(`mock:${key}:${i}`), id, i + 1, q.difficulty, q.question_text, JSON.stringify(q.expected_points),
      a?.answer ?? null, a?.score ?? null, a?.feedback ?? null, q.question_id]);
  }
  console.log(key, id, questions.slice(0, 3).map((q) => q.question_text));
  return id;
}
const answer = 'Em trình bày khái niệm chính, sau đó nêu ví dụ từ dự án thanh toán em đã làm.';
await session('live', 'SQL & Database Design', 'in_progress', []);
const done = await session('done', 'Node.js & NestJS', 'completed',
  [85, 80, 75, 70, 78, 72, 68, 60, 64, 66].map((score) => ({ score, answer, feedback: 'Nêu đúng ý chính; nên bổ sung ví dụ và đánh đổi.' })));
await sql(`INSERT INTO interview_results (result_id, session_id, overall_score, strengths, weaknesses, action_plan)
  VALUES ($1, $2, 72, $3, $4, $5) ON CONFLICT (result_id) DO UPDATE SET action_plan = EXCLUDED.action_plan`, [demoId('mock:done:result'), done,
  JSON.stringify(['Nắm vững event loop và dependency injection', 'Trả lời có cấu trúc, có ví dụ từ dự án thật']),
  JSON.stringify(['Chưa phân biệt rõ retry và idempotency của background job', 'Ít nói về đánh đổi khi scale nhiều instance']),
  ['Ôn lại retry, backoff và stalled job của BullMQ', 'Tìm hiểu Redis adapter khi scale Socket.IO', 'Luyện trả lời theo khung tình huống – hành động – kết quả'].join('\n')]);

// One scorecard on the finished onsite interview of Hoàng Thị Lan.
await sql(`INSERT INTO interview_scorecards (id, organization_id, interview_id, author_id, technical_skills, problem_solving, communication,
  culture_fit, recommendation, comment, updated_at)
  SELECT $1, $2, interview_id, interviewer_id, 5, 4, 4, 5, 'strong_yes', $3, now() AT TIME ZONE 'UTC' FROM interview_schedules WHERE interview_id = $4
  ON CONFLICT DO NOTHING`, [demoId('scorecard:lan'), demoId('org:lamson'),
  'Nắm chắc Kafka và transaction của PostgreSQL. Giải thích rõ cách xử lý message trùng. Đề xuất gửi offer.', demoId('interview:lanOnsite')]);
