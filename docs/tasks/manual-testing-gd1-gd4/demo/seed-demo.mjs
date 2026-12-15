// Seed the presentation dataset (demo/data.mjs) into a FRESH test-stack database (ats_test on localhost:55432).
// Usage from the repo root, after the API container has run its migrations:
//   node docs/tasks/manual-testing-gd1-gd4/demo/seed-demo.mjs
// Refuses to run twice: start a fresh volume instead (see README, "Dữ liệu demo").
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  AI_REASONING, AI_USAGE, APPLICATIONS, CANDIDATES, HAI_DANG, INTERVIEWS, JOBS, LAM_SON, MODEL_PRICES, PASSWORD,
  appId, demoId,
} from './data.mjs';

const require = createRequire(new URL('../../../../package.json', import.meta.url));
const pg = require('pg');
const bcrypt = require('bcrypt');

const DAY = 86_400_000;
const WEB = process.env.DEMO_WEB_URL ?? 'http://localhost:3001';
// Timestamps are `timestamp without time zone` holding UTC: send UTC strings, never a JS Date (pg would send
// local time with an offset that the column drops, which shifted dates by 7 hours in the old fixtures).
const at = (msFromNow) => new Date(Date.now() + msFromNow).toISOString().replace('Z', '');
const slugOf = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .replace(/[^A-Za-z]+/g, '');

const pool = new pg.Pool({ connectionString: 'postgresql://ats_test:ats-local-test@localhost:55432/ats_test' });
const db = await pool.connect();
const q = (sql, values = []) => db.query(sql, values);

try {
  assert.equal((await q('SELECT current_database() AS name')).rows[0].name, 'ats_test');
  const existing = await q('SELECT 1 FROM organizations WHERE slug = $1', [LAM_SON.slug]);
  if (existing.rowCount) throw new Error('Dữ liệu demo đã có trong DB này. Seed lại trên một volume mới (README, mục Dữ liệu demo).');

  await q('BEGIN');
  const hash = await bcrypt.hash(PASSWORD, 10);

  // Skills (global, unique by name)
  const allSkills = new Set([...Object.values(JOBS).flatMap((j) => j.skills), ...Object.values(CANDIDATES).flatMap((c) => c.skills)]);
  const skillIds = {};
  for (const name of allSkills) {
    await q('INSERT INTO skills (skill_id, name) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING', [demoId(`skill:${name}`), name]);
    skillIds[name] = (await q('SELECT skill_id FROM skills WHERE name = $1', [name])).rows[0].skill_id;
  }

  // Organizations, departments, AI configs
  for (const org of [LAM_SON, HAI_DANG]) {
    await q('INSERT INTO organizations (organization_id, name, slug, created_at) VALUES ($1, $2, $3, $4)',
      [demoId(`org:${org.key}`), org.name, org.slug, at(-60 * DAY)]);
    for (const [key, d] of Object.entries(org.departments)) {
      await q('INSERT INTO departments (department_id, organization_id, name, description, color, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
        [demoId(`dept:${org.key}:${key}`), demoId(`org:${org.key}`), d.name, d.description, d.color, at(-60 * DAY)]);
    }
  }
  const lamsonOrg = demoId('org:lamson');
  const cfg = LAM_SON.aiConfig;
  await q(`INSERT INTO ai_configs (config_id, organization_id, name, description, is_default, skills_weight, experience_weight,
           education_weight, minimum_score_threshold) VALUES ($1,$2,$3,$4,true,$5,$6,$7,$8)`,
    [demoId('config:lamson'), lamsonOrg, cfg.name, cfg.description, cfg.skills, cfg.experience, cfg.education, cfg.threshold]);
  for (const c of HAI_DANG.aiConfigs) {
    await q(`INSERT INTO ai_configs (config_id, organization_id, name, is_default, skills_weight, experience_weight,
             education_weight, minimum_score_threshold) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [demoId(`config:haidang:${c.key}`), demoId('org:haidang'), c.name, c.isDefault, c.skills, c.experience, c.education, c.threshold]);
  }

  // Staff of Lam Sơn
  const admin = LAM_SON.orgAdmin;
  await q(`INSERT INTO users (user_id, email, phone_number, password_hash, full_name, role, email_verified, organization_id, created_at)
           VALUES ($1,$2,$3,$4,$5,'org_admin',true,$6,$7)`,
    [demoId('user:bao'), admin.email, admin.phone, hash, admin.name, lamsonOrg, at(-60 * DAY)]);
  for (const [key, r] of Object.entries(LAM_SON.recruiters)) {
    await q(`INSERT INTO users (user_id, email, phone_number, password_hash, full_name, role, email_verified, created_at)
             VALUES ($1,$2,$3,$4,$5,'recruiter',true,$6)`, [demoId(`user:${key}`), r.email, r.phone, hash, r.name, at(-55 * DAY)]);
    await q('INSERT INTO recruiters (recruiter_id, user_id, organization_id, department_id, position) VALUES ($1,$2,$3,$4,$5)',
      [demoId(`recruiter:${key}`), demoId(`user:${key}`), lamsonOrg, demoId(`dept:lamson:${r.department}`), r.position]);
  }

  // Jobs
  for (const [key, j] of Object.entries(JOBS)) {
    const jobId = demoId(`job:${key}`);
    await q(`INSERT INTO job_postings (job_id, organization_id, department_id, created_by, title, location_type, salary_min, salary_max,
             description, status, created_at, published_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [jobId, lamsonOrg, demoId(`dept:lamson:${j.department}`), demoId(`recruiter:${j.owner}`), j.title, j.locationType,
        j.salary[0], j.salary[1], j.description, j.status, at(-j.daysAgo * DAY),
        j.status === 'active' ? at(-j.daysAgo * DAY) : null]);
    for (const skill of j.skills) {
      await q('INSERT INTO job_posting_skills (id, organization_id, job_id, skill_id, is_required) VALUES ($1,$2,$3,$4,true)',
        [demoId(`job-skill:${key}:${skill}`), lamsonOrg, jobId, skillIds[skill]]);
    }
  }

  // Candidates with a parsed, confirmed CV
  for (const c of Object.values(CANDIDATES)) {
    const userId = demoId(`user:${c.key}`);
    const candidateId = demoId(`candidate:${c.key}`);
    const cvId = demoId(`cv:${c.key}`);
    await q(`INSERT INTO users (user_id, email, password_hash, full_name, role, email_verified, created_at)
             VALUES ($1,$2,$3,$4,'candidate',true,$5)`, [userId, c.email, hash, c.name, at(-30 * DAY)]);
    await q('INSERT INTO candidates (candidate_id, user_id, current_title, years_of_experience) VALUES ($1,$2,$3,$4)',
      [candidateId, userId, c.title, c.years]);
    await q(`INSERT INTO cvs (cv_id, candidate_id, file_name, file_path, parsing_status, uploaded_at)
             VALUES ($1,$2,$3,$4,'completed',$5)`, [cvId, candidateId, `CV_${slugOf(c.name)}.pdf`, `demo/CV_${slugOf(c.name)}.pdf`, at(-30 * DAY)]);
    await q(`INSERT INTO cv_parsed_data (id, cv_id, summary, location, skills, experience, education, projects, certificates, is_confirmed)
             VALUES ($1,$2,$3,'Hà Nội',$4::jsonb,$5::jsonb,$6::jsonb,'[]'::jsonb,'[]'::jsonb,true)`,
      [demoId(`parsed:${c.key}`), cvId, `${c.title} với ${c.years} năm kinh nghiệm.`,
        JSON.stringify({ technical: c.skills, soft: ['Làm việc nhóm', 'Giao tiếp'], languages: ['Tiếng Anh'] }),
        JSON.stringify([{ company: 'Công ty phần mềm (ẩn tên)', position: c.title, start_date: `${2026 - c.years}-01`, end_date: null, description: null }]),
        JSON.stringify([{ institution: 'Đại học Bách khoa Hà Nội', degree: 'Bachelor', major: 'Công nghệ thông tin' }])]);
  }

  // Applications, their history and AI screenings
  for (const [ck, jk, status, path, scores, daysAgo] of APPLICATIONS) {
    const c = CANDIDATES[ck];
    const j = JOBS[jk];
    const id = appId(ck, jk);
    const applied = -daysAgo * DAY;
    const lastStep = applied + (path.length - 1) * 2 * DAY;
    await q(`INSERT INTO applications (application_id, organization_id, job_id, candidate_id, cv_id, status, applied_at, current_stage_since)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, lamsonOrg, demoId(`job:${jk}`), demoId(`candidate:${ck}`), demoId(`cv:${ck}`), status, at(applied), at(lastStep)]);
    for (const [step, toStatus] of path.entries()) {
      const by = toStatus === 'applied' || toStatus === 'cancelled' ? demoId(`user:${ck}`) : demoId(`user:${j.owner}`);
      await q(`INSERT INTO application_history (id, organization_id, application_id, from_status, to_status, changed_by, changed_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [demoId(`history:${ck}:${jk}:${step}`), lamsonOrg, id, step === 0 ? null : path[step - 1], toStatus, by, at(applied + step * 2 * DAY)]);
    }
    if (scores) {
      const [s, e, ed] = scores;
      const overall = Math.round(s * cfg.skills + e * cfg.experience + ed * cfg.education);
      const pass = overall >= cfg.threshold;
      const matched = c.skills.filter((skill) => j.skills.includes(skill));
      const missing = j.skills.filter((skill) => !c.skills.includes(skill));
      await q(`INSERT INTO cv_screenings (screening_id, organization_id, application_id, cv_id, config_id, status, overall_score,
               skills_score, experience_score, education_score, ai_recommendation, ai_reasoning, matched_skills, missing_skills, screened_at)
               VALUES ($1,$2,$3,$4,$5,'completed',$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14)`,
        [demoId(`screening:${ck}:${jk}`), lamsonOrg, id, demoId(`cv:${ck}`), demoId('config:lamson'), overall, s, e, ed,
          pass ? 'interview' : 'reject', (pass ? AI_REASONING.match : AI_REASONING.weak)(c, j),
          JSON.stringify(matched), JSON.stringify(missing), at(applied + 2 * DAY)]);
    }
  }

  // Interviews
  for (const [key, iv] of Object.entries(INTERVIEWS)) {
    const [ck, jk] = iv.application.split(':');
    const start = iv.hoursFromNow !== undefined ? iv.hoursFromNow * 3_600_000 : iv.minutesFromNow * 60_000;
    // An online interview without an outside link uses the built-in room, stored as its web URL (interview-room.rules).
    const room = iv.type === 'online' ? `${WEB}/interview-room/${demoId(`interview:${key}`)}` : null;
    await q(`INSERT INTO interview_schedules (interview_id, organization_id, application_id, scheduled_by, interviewer_id,
             interview_type, start_at, duration_minutes, location, online_meeting_link, status) VALUES ($1,$2,$3,$4,$4,$5,$6,60,$7,$8,$9)`,
      [demoId(`interview:${key}`), lamsonOrg, appId(ck, jk), demoId(`user:${iv.interviewer}`), iv.type, at(start),
        iv.location ?? null, room, iv.status]);
  }

  // AI usage this month and the model prices already entered
  for (const [action, model, input, output, calls] of AI_USAGE) {
    for (let i = 0; i < calls; i++) {
      await q(`INSERT INTO ai_usage_logs (log_id, action_type, reference_id, model_name, prompt_tokens, completion_tokens, duration_ms,
               status, organization_id, created_at) VALUES ($1,$2,NULL,$3,$4,$5,$6,'success',$7,$8)`,
        [demoId(`log:${action}:${i}`), action, model, Math.round(input / calls), Math.round(output / calls), 1800 + (i % 7) * 230,
          lamsonOrg, at(-((i % 20) + 1) * 3_600_000)]);
    }
  }
  for (const [model, input, output] of MODEL_PRICES) {
    await q(`INSERT INTO ai_model_prices (model_name, input_usd_per_million, output_usd_per_million, updated_at)
             VALUES ($1,$2,$3,now()) ON CONFLICT (model_name) DO NOTHING`, [model, input, output]);
  }

  await q('COMMIT');
  console.log(`Demo data ready: ${Object.keys(CANDIDATES).length} candidates, ${APPLICATIONS.length} applications, ${Object.keys(JOBS).length} jobs.`);
  console.log(`All demo accounts use the password ${PASSWORD}. Admin: docker-compose.test.yml ADMIN_EMAIL / ADMIN_PASSWORD.`);
} catch (error) {
  await q('ROLLBACK').catch(() => {});
  throw error;
} finally {
  db.release();
  await pool.end();
}
