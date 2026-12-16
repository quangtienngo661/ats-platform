-- One application per candidate and job, not counting withdrawn ones (a candidate may
-- withdraw and apply again, which is why 20260430180818 dropped the full unique index).
--
-- The service checks first, but two simultaneous requests both pass that check; only the
-- database can refuse the second one. Prisma cannot express a partial index, so it lives
-- only here, not in schema.prisma.
--
-- Fails if such duplicates already exist. Which one to keep is a recruiter's decision, so
-- nothing is changed automatically. List them with:
--   SELECT job_id, candidate_id, array_agg(application_id) FROM applications
--   WHERE status <> 'cancelled' GROUP BY 1, 2 HAVING count(*) > 1;

CREATE UNIQUE INDEX "applications_one_active_per_job_candidate_idx"
    ON "applications" ("job_id", "candidate_id")
    WHERE "status" <> 'cancelled';
