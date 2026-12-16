-- Removes only the rows of seed-load.sql (organizations gd5-load-*, users gd5-load-*) from ats_test.
DO $$ BEGIN IF current_database() <> 'ats_test' THEN RAISE EXCEPTION 'ats_test only'; END IF; END $$;
BEGIN;
CREATE TEMP TABLE o AS SELECT organization_id FROM organizations WHERE slug LIKE 'gd5-load-%';
DELETE FROM application_history WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM cv_screenings WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM applications WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM job_postings WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM ai_configs WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM recruiters WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM users WHERE email LIKE 'gd5-load-%@ats.test';
DELETE FROM departments WHERE organization_id IN (SELECT organization_id FROM o);
DELETE FROM organizations WHERE organization_id IN (SELECT organization_id FROM o);
COMMIT;
SELECT (SELECT count(*) FROM organizations) AS organizations, (SELECT count(*) FROM applications) AS applications, (SELECT count(*) FROM job_postings) AS jobs;
