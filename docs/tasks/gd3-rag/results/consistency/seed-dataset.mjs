// Seed data for the GĐ3 consistency measurement (Task 5.1 step 3), approved by the owner on 12/12/2026:
// synthetic CVs only, no real person's data.
//
//   node seed-dataset.mjs > seed-dataset.sql      # writes the SQL; touches nothing
//   docker exec -i ats-postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < seed-dataset.sql
//
// Every id is derived from a fixed key (md5 → uuid), so running the SQL twice changes nothing.
// What it creates, in organization `ats-demo`, department "Công nghệ thông tin":
//   - one recruiter, who cannot log in unless SEED_RECRUITER_HASH (a bcrypt hash) is set when generating,
//   - the skills the two postings use, with synonyms (only fills synonyms that are still empty),
//   - 2 active postings: Backend NestJS and Frontend React,
//   - 16 candidates with a parsed, confirmed CV and an application in `screening`:
//       10 measured pairs (p1–p10, 5 per posting) with a pending screening the runner re-queues,
//       6 anchors (a1–a6, 3 per posting) whose screening is completed and reviewed, so `skills_anchors`
//       has k = 3 reviewed neighbours per posting. Reviewed scores are set here by hand: they stand in
//       for a recruiter's review and are the only scores in this file that are not produced by the AI.
import { createHash } from 'node:crypto';

// Login is off by default: no password or hash belongs in this repository. Set SEED_RECRUITER_HASH to call
// recruiter endpoints such as co-pilot explain, and do not commit the SQL that run writes.
export const SEED_RECRUITER_EMAIL = 'consistency.recruiter@ats.local.test';
const SEED_RECRUITER_HASH = process.env.SEED_RECRUITER_HASH;
const ORG = '00000000-0000-4000-8000-000000000001';
const DEPT_NAME = 'Công nghệ thông tin';
const id = (key) => {
  const h = createHash('md5').update(`ats-consistency:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;

const SKILLS = {
  'NestJS': ['Nest', 'Nest.js'],
  'Node.js': ['Node', 'NodeJS'],
  'PostgreSQL': ['Postgres', 'PostgresQL'],
  'TypeScript': ['TS'],
  'Redis': [],
  'Docker': [],
  'React.js': ['React', 'ReactJS'],
  'HTML': ['HTML5'],
  'CSS': ['CSS3'],
  'Next.js': ['Next', 'NextJS'],
  'Tailwind CSS': ['Tailwind', 'TailwindCSS'],
};

const JOBS = {
  be: {
    title: 'Backend Developer (NestJS) — dữ liệu đo nhất quán',
    required: ['NestJS', 'Node.js', 'PostgreSQL', 'TypeScript'],
    optional: ['Redis', 'Docker'],
    parsed: {
      job_summary: 'Phát triển và vận hành REST API cho hệ thống tuyển dụng, làm việc với hàng đợi và cơ sở dữ liệu quan hệ.',
      responsibilities: ['Thiết kế và viết API bằng NestJS', 'Tối ưu truy vấn PostgreSQL', 'Viết unit test cho service', 'Xử lý job nền bằng hàng đợi'],
      requirements: { hard_skills: ['NestJS', 'Node.js', 'PostgreSQL', 'TypeScript'], soft_skills: ['Làm việc nhóm', 'Giải quyết vấn đề'], languages: ['Vietnamese', 'English'], education_level: 'Bachelor', minimum_experience_years: 2 },
      nice_to_haves: ['Redis', 'Docker'],
      benefits: [],
    },
  },
  fe: {
    title: 'Frontend Developer (React) — dữ liệu đo nhất quán',
    required: ['React.js', 'TypeScript', 'HTML', 'CSS'],
    optional: ['Next.js', 'Tailwind CSS'],
    parsed: {
      job_summary: 'Xây dựng giao diện web cho nhà tuyển dụng và ứng viên bằng React và TypeScript.',
      responsibilities: ['Phát triển component React tái sử dụng', 'Làm việc với API REST', 'Đảm bảo giao diện responsive và dễ truy cập', 'Viết test cho component'],
      requirements: { hard_skills: ['React.js', 'TypeScript', 'HTML', 'CSS'], soft_skills: ['Giao tiếp', 'Tỉ mỉ'], languages: ['Vietnamese', 'English'], education_level: 'Bachelor', minimum_experience_years: 1 },
      nice_to_haves: ['Next.js', 'Tailwind CSS'],
      benefits: [],
    },
  },
};

const exp = (company, position, start, end, description) => ({ company, position, start_date: start, end_date: end, description });
const edu = (major, degree = 'Bachelor', institution = 'Trường Đại học Công nghệ Thông tin – ĐHQG-HCM') => ({ major, degree, institution });

// fit: what the CV was written to be, for the reader of the results; the AI never sees it.
const CANDIDATES = [
  // Backend posting — measured
  { key: 'p1', job: 'be', fit: 'mạnh', name: 'Trần Minh Khoa', title: 'Backend Developer', years: 4,
    summary: 'Backend developer 4 năm kinh nghiệm với NestJS và PostgreSQL, từng thiết kế hệ thống xử lý đơn hàng dùng hàng đợi Redis.',
    technical: ['NestJS', 'NodeJS', 'Postgres', 'TypeScript', 'Redis', 'Docker', 'Jest'],
    experience: [exp('Công ty TNHH Thương mại Sao Việt', 'Backend Developer', '2022-03', 'nay', 'Thiết kế REST API NestJS cho 200 nghìn người dùng; tối ưu truy vấn PostgreSQL giảm 60% thời gian phản hồi.'), exp('Startup Giao Nhanh', 'Junior Backend Developer', '2020-07', '2022-02', 'Viết service Node.js xử lý vận đơn, job nền bằng BullMQ.')],
    education: [edu('Kỹ thuật Phần mềm')] },
  { key: 'p2', job: 'be', fit: 'khá', name: 'Lê Thu Hà', title: 'Node.js Developer', years: 2,
    summary: 'Lập trình viên Node.js 2 năm, làm API với Express và MySQL, đang chuyển sang TypeScript.',
    technical: ['Node', 'Express.js', 'MySQL', 'TypeScript', 'Docker'],
    experience: [exp('Công ty CP Phần mềm Biển Xanh', 'Node.js Developer', '2022-09', 'nay', 'Phát triển API Express cho ứng dụng đặt lịch khám; viết migration MySQL.')],
    education: [edu('Hệ thống Thông tin')] },
  { key: 'p3', job: 'be', fit: 'trung bình', name: 'Phạm Quốc Bảo', title: 'Java Backend Intern', years: 1,
    summary: 'Thực tập sinh backend Java Spring Boot 1 năm, có làm một dự án nhỏ bằng Node.js.',
    technical: ['Java', 'Spring Boot', 'Node.js', 'PostgreSQL'],
    experience: [exp('Công ty TNHH Giải pháp Số Nam Á', 'Java Backend Intern', '2023-06', '2024-06', 'Viết API Spring Boot quản lý kho, dùng PostgreSQL.')],
    education: [edu('Khoa học Máy tính')] },
  { key: 'p4', job: 'be', fit: 'yếu', name: 'Nguyễn Hoàng Yến', title: 'Frontend Developer', years: 0,
    summary: 'Sinh viên mới tốt nghiệp, làm giao diện React trong các đồ án môn học.',
    technical: ['React', 'JavaScript', 'HTML', 'CSS'],
    experience: [],
    education: [edu('Công nghệ Thông tin')] },
  { key: 'p5', job: 'be', fit: 'lệch hẳn', name: 'Võ Thanh Tùng', title: 'Manual QA Tester', years: 3,
    summary: 'Kiểm thử viên thủ công 3 năm, viết test case và báo lỗi cho ứng dụng di động.',
    technical: ['Manual Testing', 'Selenium', 'SQL', 'Jira'],
    experience: [exp('Công ty CP Ứng dụng Di động Ánh Dương', 'QA Tester', '2021-05', 'nay', 'Viết và chạy test case cho ứng dụng thương mại điện tử.')],
    education: [edu('Kỹ thuật Phần mềm', 'College', 'Cao đẳng Kỹ thuật Cao Thắng')] },
  // Frontend posting — measured
  { key: 'p6', job: 'fe', fit: 'mạnh', name: 'Đặng Gia Linh', title: 'Frontend Developer', years: 3,
    summary: 'Frontend developer 3 năm với React, Next.js và TypeScript, chú trọng hiệu năng và khả năng truy cập.',
    technical: ['ReactJS', 'TypeScript', 'HTML5', 'CSS3', 'NextJS', 'Tailwind', 'Jest'],
    experience: [exp('Công ty TNHH Công nghệ Mây Trắng', 'Frontend Developer', '2021-08', 'nay', 'Xây dựng dashboard Next.js App Router; giảm 40% thời gian tải trang bằng code splitting.')],
    education: [edu('Kỹ thuật Phần mềm')] },
  { key: 'p7', job: 'fe', fit: 'khá', name: 'Bùi Ngọc Ánh', title: 'Vue.js Developer', years: 2,
    summary: 'Lập trình viên frontend 2 năm chủ yếu dùng Vue.js, có làm một module bằng React.',
    technical: ['Vue.js', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'React.js'],
    experience: [exp('Công ty CP Truyền thông Số Hừng Đông', 'Frontend Developer', '2022-10', 'nay', 'Phát triển trang quản trị bằng Vue.js, bảo trì một module React.')],
    education: [edu('Mạng máy tính và Truyền thông')] },
  { key: 'p8', job: 'fe', fit: 'trung bình', name: 'Huỳnh Đức Thịnh', title: 'Angular Developer', years: 1,
    summary: 'Lập trình viên Angular 1 năm, quen TypeScript và RxJS.',
    technical: ['Angular', 'TypeScript', 'HTML', 'SCSS', 'RxJS'],
    experience: [exp('Công ty TNHH Phần mềm Kim Long', 'Angular Developer', '2023-09', 'nay', 'Làm form nghiệp vụ bằng Angular Reactive Forms.')],
    education: [edu('Khoa học Máy tính')] },
  { key: 'p9', job: 'fe', fit: 'yếu', name: 'Mai Anh Quân', title: 'Backend Developer', years: 2,
    summary: 'Backend developer NestJS 2 năm, biết HTML/CSS cơ bản.',
    technical: ['NestJS', 'PostgreSQL', 'HTML', 'CSS'],
    experience: [exp('Công ty CP Dữ liệu Phương Nam', 'Backend Developer', '2022-11', 'nay', 'Viết API NestJS báo cáo doanh thu.')],
    education: [edu('Hệ thống Thông tin')] },
  { key: 'p10', job: 'fe', fit: 'lệch hẳn', name: 'Trương Mỹ Duyên', title: 'UI/UX Designer', years: 2,
    summary: 'Nhà thiết kế UI/UX 2 năm, làm wireframe và prototype trên Figma.',
    technical: ['Figma', 'UI/UX', 'Adobe XD', 'HTML'],
    experience: [exp('Agency Sáng Tạo Bảy Màu', 'UI/UX Designer', '2022-06', 'nay', 'Thiết kế giao diện website bán hàng và ứng dụng di động.')],
    education: [edu('Thiết kế Đồ họa', 'Bachelor', 'Trường Đại học Kiến trúc TP.HCM')] },
  // Anchors: reviewed screenings, three per posting.
  { key: 'a1', job: 'be', anchor: [88, 85, 80], name: 'Đỗ Hữu Nghĩa', title: 'Senior Backend Developer', years: 5,
    summary: 'Backend developer 5 năm, NestJS, PostgreSQL, Redis, dẫn dắt nhóm 3 người.',
    technical: ['NestJS', 'Node.js', 'PostgreSQL', 'TypeScript', 'Redis', 'Docker', 'Kubernetes'],
    experience: [exp('Công ty CP Fintech Thịnh Phát', 'Senior Backend Developer', '2019-04', 'nay', 'Thiết kế hệ thống thanh toán NestJS, phân vùng bảng PostgreSQL lớn.')],
    education: [edu('Kỹ thuật Phần mềm')] },
  { key: 'a2', job: 'be', anchor: [62, 55, 75], name: 'Cao Thị Mai', title: 'Junior Backend Developer', years: 1,
    summary: 'Backend 1 năm với Express và MongoDB, mới học NestJS.',
    technical: ['Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'NestJS'],
    experience: [exp('Công ty TNHH Web Việt', 'Junior Backend Developer', '2023-08', 'nay', 'Viết API Express cho website tin tức.')],
    education: [edu('Công nghệ Thông tin')] },
  { key: 'a3', job: 'be', anchor: [30, 25, 70], name: 'Lý Minh Tâm', title: 'IT Helpdesk', years: 2,
    summary: 'Nhân viên hỗ trợ kỹ thuật 2 năm, cài đặt máy và mạng nội bộ.',
    technical: ['Windows Server', 'Networking', 'Excel'],
    experience: [exp('Công ty CP Bán lẻ Hoàng Gia', 'IT Helpdesk', '2022-01', 'nay', 'Hỗ trợ người dùng, quản lý thiết bị.')],
    education: [edu('Mạng máy tính và Truyền thông', 'College', 'Cao đẳng Công nghệ Thủ Đức')] },
  { key: 'a4', job: 'fe', anchor: [90, 80, 75], name: 'Phan Bảo Ngọc', title: 'Senior Frontend Developer', years: 5,
    summary: 'Frontend 5 năm, React, Next.js, TypeScript, xây dựng design system nội bộ.',
    technical: ['React.js', 'Next.js', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS', 'Storybook'],
    experience: [exp('Công ty TNHH Thương mại Điện tử Lan Anh', 'Senior Frontend Developer', '2019-02', 'nay', 'Dẫn dắt việc chuyển ứng dụng sang Next.js, xây design system.')],
    education: [edu('Khoa học Máy tính')] },
  { key: 'a5', job: 'fe', anchor: [65, 60, 70], name: 'Hồ Văn Lộc', title: 'Frontend Developer', years: 1,
    summary: 'Frontend 1 năm với React và JavaScript, chưa dùng TypeScript trong dự án thật.',
    technical: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'],
    experience: [exp('Công ty CP Du lịch Trực tuyến Biển Bạc', 'Frontend Developer', '2023-07', 'nay', 'Làm trang đặt tour bằng React.')],
    education: [edu('Công nghệ Thông tin')] },
  { key: 'a6', job: 'fe', anchor: [35, 20, 65], name: 'Kiều Thanh Hằng', title: 'Content Marketing', years: 2,
    summary: 'Nhân viên nội dung 2 năm, biết sửa giao diện WordPress cơ bản.',
    technical: ['WordPress', 'SEO', 'HTML'],
    experience: [exp('Công ty TNHH Truyền thông Mặt Trời', 'Content Marketing', '2022-03', 'nay', 'Viết bài và cập nhật website WordPress.')],
    education: [edu('Marketing', 'Bachelor', 'Trường Đại học Kinh tế TP.HCM')] },
];

const out = [];
const sql = (s) => out.push(s);
const recruiterUser = id('recruiter-user');
sql('BEGIN;');
sql(`-- Generated by seed-dataset.mjs; do not edit by hand.`);
sql(`INSERT INTO users (user_id, email, password_hash, full_name, role, status, email_verified)
VALUES (${q(recruiterUser)}, ${q(SEED_RECRUITER_EMAIL)}, ${q(SEED_RECRUITER_HASH ?? '!')}, 'Recruiter đo nhất quán', 'recruiter', 'active', true)
ON CONFLICT (user_id) DO ${SEED_RECRUITER_HASH ? 'UPDATE SET password_hash = EXCLUDED.password_hash' : 'NOTHING'};`);
sql(`INSERT INTO recruiters (recruiter_id, user_id, organization_id, department_id, position)
SELECT ${q(id('recruiter'))}, ${q(recruiterUser)}, ${q(ORG)}, department_id, 'Seed'
FROM departments WHERE organization_id = ${q(ORG)} AND name = ${q(DEPT_NAME)}
ON CONFLICT (recruiter_id) DO NOTHING;`);

for (const [name, synonyms] of Object.entries(SKILLS)) {
  sql(`INSERT INTO skills (skill_id, name, synonyms) VALUES (${q(id(`skill:${name}`))}, ${q(name)}, ${j(synonyms)})
ON CONFLICT (name) DO UPDATE SET synonyms = EXCLUDED.synonyms WHERE skills.synonyms IS NULL OR skills.synonyms = '[]'::jsonb;`);
}

for (const [key, job] of Object.entries(JOBS)) {
  const jobId = id(`job:${key}`);
  sql(`INSERT INTO job_postings (job_id, organization_id, department_id, created_by, title, location_type, description, parsed_requirements, status, published_at)
SELECT ${q(jobId)}, ${q(ORG)}, department_id, ${q(id('recruiter'))}, ${q(job.title)}, 'hybrid', ${q(job.parsed.job_summary)}, ${j(job.parsed)}, 'active', now()
FROM departments WHERE organization_id = ${q(ORG)} AND name = ${q(DEPT_NAME)}
ON CONFLICT (job_id) DO NOTHING;`);
  for (const [skill, isRequired] of [...job.required.map((s) => [s, true]), ...job.optional.map((s) => [s, false])]) {
    sql(`INSERT INTO job_posting_skills (id, organization_id, job_id, skill_id, is_required)
SELECT ${q(id(`jps:${key}:${skill}`))}, ${q(ORG)}, ${q(jobId)}, skill_id, ${isRequired} FROM skills WHERE name = ${q(skill)}
ON CONFLICT (job_id, skill_id) DO NOTHING;`);
  }
}

const CONFIG = `(SELECT config_id FROM ai_configs WHERE organization_id = ${q(ORG)} AND is_default LIMIT 1)`;
for (const c of CANDIDATES) {
  const user = id(`user:${c.key}`), cand = id(`cand:${c.key}`), cv = id(`cv:${c.key}`), parsed = id(`parsed:${c.key}`);
  const app = id(`app:${c.key}`), screening = id(`screening:${c.key}`), jobId = id(`job:${c.job}`);
  sql(`INSERT INTO users (user_id, email, password_hash, full_name, role, status, email_verified)
VALUES (${q(user)}, ${q(`consistency.${c.key}@ats.local.test`)}, '!seed-no-login', ${q(c.name)}, 'candidate', 'active', true) ON CONFLICT (user_id) DO NOTHING;`);
  sql(`INSERT INTO candidates (candidate_id, user_id, current_title, years_of_experience) VALUES (${q(cand)}, ${q(user)}, ${q(c.title)}, ${c.years}) ON CONFLICT (candidate_id) DO NOTHING;`);
  sql(`INSERT INTO cvs (cv_id, candidate_id, file_name, file_path, raw_text, parsing_status)
VALUES (${q(cv)}, ${q(cand)}, ${q(`${c.key}.pdf`)}, ${q(`seed/consistency/${c.key}.pdf`)}, ${q(`${c.name}\n${c.title}\n${c.summary}`)}, 'completed') ON CONFLICT (cv_id) DO NOTHING;`);
  sql(`INSERT INTO cv_parsed_data (id, cv_id, summary, experience, education, skills, projects, certificates, is_confirmed)
VALUES (${q(parsed)}, ${q(cv)}, ${q(c.summary)}, ${j(c.experience)}, ${j(c.education)}, ${j({ technical: c.technical, soft: [], languages: ['Vietnamese'] })}, '[]'::jsonb, '[]'::jsonb, true) ON CONFLICT (id) DO NOTHING;`);
  sql(`INSERT INTO applications (application_id, organization_id, job_id, candidate_id, cv_id, status)
VALUES (${q(app)}, ${q(ORG)}, ${q(jobId)}, ${q(cand)}, ${q(cv)}, 'screening') ON CONFLICT (application_id) DO NOTHING;`);
  sql(`INSERT INTO application_history (id, organization_id, application_id, from_status, to_status, changed_by, notes)
VALUES (${q(id(`hist:${c.key}`))}, ${q(ORG)}, ${q(app)}, NULL, 'applied', ${q(user)}, 'Seed đo nhất quán'),
       (${q(id(`hist2:${c.key}`))}, ${q(ORG)}, ${q(app)}, 'applied', 'screening', ${q(recruiterUser)}, 'Seed đo nhất quán')
ON CONFLICT (id) DO NOTHING;`);
  if (c.anchor) {
    const [s, e, d] = c.anchor;
    // The AI's own scores are set 6 points off the reviewed ones, as a recruiter's correction would leave them.
    sql(`INSERT INTO cv_screenings (screening_id, organization_id, application_id, cv_id, config_id, status,
  skills_score, experience_score, education_score, overall_score, ai_recommendation, ai_reasoning, screened_at,
  reviewed_by_id, reviewed_at, reviewed_skills_score, reviewed_experience_score, reviewed_education_score, reviewed_overall_score, review_note, rag_mode)
SELECT ${q(screening)}, ${q(ORG)}, ${q(app)}, ${q(cv)}, cfg.config_id, 'completed',
  ${s + 6}, ${e + 6}, ${d}, round(${s + 6} * cfg.skills_weight + ${e + 6} * cfg.experience_weight + ${d} * cfg.education_weight, 1),
  CASE WHEN round(${s} * cfg.skills_weight + ${e} * cfg.experience_weight + ${d} * cfg.education_weight, 1) >= cfg.minimum_score_threshold THEN 'interview'::ai_recommendation ELSE 'reject'::ai_recommendation END,
  'Seed: lượt chấm mốc cho phép đo nhất quán.', now(),
  ${q(recruiterUser)}, now(), ${s}, ${e}, ${d}, round(${s} * cfg.skills_weight + ${e} * cfg.experience_weight + ${d} * cfg.education_weight, 1),
  'Seed: điểm người duyệt cho phép đo nhất quán (đặt tay).', 'skills'
FROM ai_configs cfg WHERE cfg.config_id = ${CONFIG}
ON CONFLICT (application_id) DO NOTHING;`);
  } else {
    sql(`INSERT INTO cv_screenings (screening_id, organization_id, application_id, cv_id, config_id, status)
VALUES (${q(screening)}, ${q(ORG)}, ${q(app)}, ${q(cv)}, ${CONFIG}, 'pending') ON CONFLICT (application_id) DO NOTHING;`);
  }
}
sql('COMMIT;');

// dataset.json for run-consistency.mjs (configId is filled from the database after seeding).
export const PAIRS = CANDIDATES.filter((c) => !c.anchor).map((c) => ({
  pairId: c.key,
  fit: c.fit,
  job: c.job,
  applicationId: id(`app:${c.key}`),
  cvId: id(`cv:${c.key}`),
  screeningId: id(`screening:${c.key}`),
  cvParsedDataId: id(`parsed:${c.key}`),
}));
export const EMBED_TARGETS = [
  ...Object.keys(SKILLS).map((name) => ({ target: 'skill', name })),
  ...CANDIDATES.map((c) => ({ target: 'cv_parsed_data', id: id(`parsed:${c.key}`) })),
];

if (process.argv.includes('--pairs')) console.log(JSON.stringify(PAIRS, null, 2));
else console.log(out.join('\n'));
