-- Load-test data for docker-compose.test.yml ONLY (database ats_test). Synthetic, no real people.
-- Pass -v recruiter_hash=<bcrypt hash of LOAD_PASSWORD>; README.md has the full command.
-- 20 organizations, 2 000 active postings (100 each), 10 000 candidates, 40 000 applications, about 100 000 history rows.
-- Organization 1 holds 10 000 applications: 500 on its first posting, the rest spread over the other 99.
-- Ids are md5 of a fixed key; running it twice changes nothing.
\set ON_ERROR_STOP on
DO $$ BEGIN IF current_database() <> 'ats_test' THEN RAISE EXCEPTION 'ats_test only'; END IF; END $$;
BEGIN;
CREATE FUNCTION pg_temp.uid(k text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT md5('gd5-load:' || k)::uuid::text $$;

INSERT INTO organizations (organization_id, name, slug)
SELECT pg_temp.uid('org' || o), 'Load org ' || o, 'gd5-load-' || o FROM generate_series(1, 20) o ON CONFLICT DO NOTHING;
INSERT INTO departments (department_id, organization_id, name, color)
SELECT pg_temp.uid('dept' || o), pg_temp.uid('org' || o), 'Load dept ' || o, '#0071E3' FROM generate_series(1, 20) o ON CONFLICT DO NOTHING;
INSERT INTO users (user_id, email, password_hash, full_name, role, email_verified)
SELECT pg_temp.uid('ru' || o), 'gd5-load-recruiter-' || o || '@ats.test', :'recruiter_hash', 'Load recruiter ' || o, 'recruiter', true
FROM generate_series(1, 20) o ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;
INSERT INTO recruiters (recruiter_id, user_id, organization_id, department_id, position)
SELECT pg_temp.uid('rec' || o), pg_temp.uid('ru' || o), pg_temp.uid('org' || o), pg_temp.uid('dept' || o), 'Recruiter'
FROM generate_series(1, 20) o ON CONFLICT DO NOTHING;
INSERT INTO ai_configs (config_id, organization_id, name, is_default, skills_weight, experience_weight, education_weight, minimum_score_threshold)
SELECT pg_temp.uid('cfg' || o), pg_temp.uid('org' || o), 'Load config', true, 0.4, 0.4, 0.2, 60 FROM generate_series(1, 20) o ON CONFLICT DO NOTHING;

INSERT INTO job_postings (job_id, organization_id, department_id, created_by, title, location_type, status, description, published_at)
SELECT pg_temp.uid('job' || o || '-' || j), pg_temp.uid('org' || o), pg_temp.uid('dept' || o), pg_temp.uid('rec' || o),
       (ARRAY['Backend', 'Frontend', 'Tester', 'DevOps', 'Data'])[1 + j % 5] || ' developer ' || o || '-' || j, 'onsite', 'active',
       repeat('Mô tả công việc mẫu cho bài đo tải. ', 40), now() - (o * 100 + j) * interval '17 minutes'
FROM generate_series(1, 20) o, generate_series(1, 100) j ON CONFLICT DO NOTHING;

INSERT INTO users (user_id, email, password_hash, full_name, role, email_verified)
SELECT pg_temp.uid('cu' || c), 'gd5-load-candidate-' || c || '@ats.test', '!', 'Ứng viên tải ' || c, 'candidate', true
FROM generate_series(1, 10000) c ON CONFLICT DO NOTHING;
INSERT INTO candidates (candidate_id, user_id) SELECT pg_temp.uid('cand' || c), pg_temp.uid('cu' || c) FROM generate_series(1, 10000) c ON CONFLICT DO NOTHING;
INSERT INTO cvs (cv_id, candidate_id, file_name, file_path, parsing_status, raw_text)
SELECT pg_temp.uid('cv' || c), pg_temp.uid('cand' || c), 'load-' || c || '.pdf', 'test-fixtures/gd5-load/' || c || '.pdf', 'completed', repeat('CV mẫu ', 400)
FROM generate_series(1, 10000) c ON CONFLICT DO NOTHING;

-- n → (organization, posting). Candidate = n within a posting block, so (job, candidate) never repeats.
CREATE TEMP TABLE load_app AS
SELECT n, o, j, c, 1 + (n * 7) % 6 AS stage, now() - ((n * 13) % 129600) * interval '1 minute' AS applied_at
FROM (
  SELECT n, 1 AS o, CASE WHEN n <= 500 THEN 1 ELSE 2 + (n - 501) % 99 END AS j, n AS c FROM generate_series(1, 10000) n
  UNION ALL
  SELECT n, 2 + (n - 10001) % 19, 1 + ((n - 10001) / 19) % 100, 1 + (n - 10001) % 10000 FROM generate_series(10001, 40000) n
) s;

INSERT INTO applications (application_id, organization_id, job_id, candidate_id, cv_id, status, applied_at, current_stage_since)
SELECT pg_temp.uid('app' || n), pg_temp.uid('org' || o), pg_temp.uid('job' || o || '-' || j), pg_temp.uid('cand' || c), pg_temp.uid('cv' || c),
       (ARRAY['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'])[stage]::application_status, applied_at, applied_at + (least(stage, 5) - 1) * interval '1 day'
FROM load_app ON CONFLICT DO NOTHING;
INSERT INTO application_history (id, organization_id, application_id, from_status, to_status, changed_by, changed_at)
SELECT pg_temp.uid('hist' || n || '-' || k), pg_temp.uid('org' || o), pg_temp.uid('app' || n),
       (CASE WHEN k > 1 THEN (ARRAY['applied', 'screening', 'interview', 'offer', 'hired'])[k - 1] END)::application_status,
       (CASE WHEN stage = 6 AND k = 2 THEN 'rejected' ELSE (ARRAY['applied', 'screening', 'interview', 'offer', 'hired'])[k] END)::application_status,
       pg_temp.uid('ru' || o), applied_at + (k - 1) * interval '1 day'
FROM load_app, LATERAL generate_series(1, CASE WHEN stage = 6 THEN 2 ELSE stage END) k ON CONFLICT DO NOTHING;
INSERT INTO cv_screenings (screening_id, organization_id, application_id, cv_id, config_id, status, overall_score, skills_score, experience_score,
                           education_score, ai_recommendation, ai_reasoning, matched_skills, missing_skills, screened_at)
SELECT pg_temp.uid('scr' || n), pg_temp.uid('org' || o), pg_temp.uid('app' || n), pg_temp.uid('cv' || c), pg_temp.uid('cfg' || o), 'completed',
       30 + n % 65, 30 + n % 65, 30 + n % 65, 30 + n % 65, CASE WHEN 30 + n % 65 >= 60 THEN 'interview' ELSE 'reject' END::ai_recommendation,
       repeat('Nhận xét mẫu của bài đo tải. ', 20), '["NestJS", "PostgreSQL", "Docker"]', '["Kubernetes", "Kafka"]', applied_at
FROM load_app WHERE stage > 1 ON CONFLICT DO NOTHING;
COMMIT;
ANALYZE;
SELECT (SELECT count(*) FROM job_postings WHERE organization_id IN (SELECT organization_id FROM organizations WHERE slug LIKE 'gd5-load-%')) AS jobs,
       (SELECT count(*) FROM applications) AS applications, (SELECT count(*) FROM application_history) AS history,
       (SELECT count(*) FROM cv_screenings) AS screenings;
