// Demo dataset for presentations: two fictional companies, real-world IT roles, Vietnamese candidates.
// Every name here is invented. Email domains use the reserved-looking ".demo" suffix, which is not a real TLD.
// IDs are derived from readable keys (demoId), so the seed and the recording scripts agree without a shared file.
import { createHash } from 'node:crypto';

export const PASSWORD = 'Demo@2026';

/** A stable UUID (v5 layout) for a readable key such as "job:backend". */
export function demoId(key) {
  const h = createHash('sha1').update(`ats-demo:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export const LAM_SON = {
  key: 'lamson',
  name: 'Công ty Cổ phần Phần mềm Lam Sơn',
  slug: 'lam-son-software',
  departments: {
    eng: { name: 'Khối Kỹ thuật phần mềm', color: '#0071E3', description: 'Phát triển sản phẩm web và nền tảng backend.' },
    data: { name: 'Khối Dữ liệu & AI', color: '#7C3AED', description: 'Kỹ thuật dữ liệu, phân tích và học máy.' },
    qa: { name: 'Khối Đảm bảo chất lượng', color: '#059669', description: 'Kiểm thử tự động và quy trình chất lượng.' },
  },
  orgAdmin: { key: 'bao', name: 'Phạm Quốc Bảo', email: 'bao.pham@lamson.demo', phone: '0903112233' },
  recruiters: {
    thu: { name: 'Nguyễn Minh Thư', email: 'thu.nguyen@lamson.demo', phone: '0912345601', department: 'eng', position: 'Trưởng nhóm tuyển dụng kỹ thuật' },
    huy: { name: 'Đặng Gia Huy', email: 'huy.dang@lamson.demo', phone: '0912345602', department: 'eng', position: 'Engineering Manager' },
    nam: { name: 'Lê Hoàng Nam', email: 'nam.le@lamson.demo', phone: '0912345603', department: 'data', position: 'Chuyên viên tuyển dụng Dữ liệu & AI' },
    maianh: { name: 'Trịnh Mai Anh', email: 'maianh.trinh@lamson.demo', phone: '0912345604', department: 'qa', position: 'Chuyên viên tuyển dụng' },
  },
  aiConfig: { name: 'Tiêu chí tuyển dụng kỹ thuật', description: 'Ưu tiên kỹ năng chuyên môn.', skills: 0.5, experience: 0.3, education: 0.2, threshold: 60 },
};

export const HAI_DANG = {
  key: 'haidang',
  name: 'Công ty TNHH Dữ liệu Hải Đăng',
  slug: 'hai-dang-data',
  departments: {
    analytics: { name: 'Phòng Phân tích dữ liệu', color: '#D97706', description: 'Báo cáo và phân tích kinh doanh.' },
    product: { name: 'Phòng Sản phẩm số', color: '#DB2777', description: 'Sản phẩm dữ liệu cho khách hàng doanh nghiệp.' },
  },
  aiConfigs: [
    { key: 'default', name: 'Tiêu chí mặc định', skills: 0.4, experience: 0.4, education: 0.2, threshold: 60, isDefault: true },
    { key: 'senior', name: 'Ưu tiên kinh nghiệm', skills: 0.3, experience: 0.5, education: 0.2, threshold: 65, isDefault: false },
  ],
  // Created on screen in the GĐ1 video, not seeded.
  newOrgAdmin: { name: 'Trần Thu Hà', email: 'ha.tran@haidang.demo' },
  newRecruiter: { name: 'Võ Quang Khải', email: 'khai.vo@haidang.demo', position: 'Chuyên viên tuyển dụng' },
  newJob: { title: 'Data Analyst', description: 'Phân tích dữ liệu bán hàng, xây dựng dashboard Power BI và đề xuất cải tiến cho khối kinh doanh.' },
};

const p = (...lines) => lines.map((line) => `<p>${line}</p>`).join('');
const ul = (...items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;

export const JOBS = {
  backend: {
    title: 'Senior Backend Engineer (Java/Spring Boot)', department: 'eng', owner: 'thu', locationType: 'hybrid',
    salary: [30_000_000, 45_000_000], status: 'active', daysAgo: 21,
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka'],
    description: p('Thiết kế và phát triển các dịch vụ thanh toán cho nền tảng thương mại điện tử của khách hàng.')
      + ul('Xây dựng API REST/gRPC với Java 21 và Spring Boot', 'Tối ưu truy vấn PostgreSQL, xử lý sự kiện qua Kafka', 'Review code và hướng dẫn kỹ sư mới')
      + p('Yêu cầu: tối thiểu 4 năm kinh nghiệm backend, hiểu về thiết kế hệ thống phân tán.'),
  },
  frontend: {
    title: 'Frontend Engineer (React/TypeScript)', department: 'eng', owner: 'thu', locationType: 'remote',
    salary: [20_000_000, 35_000_000], status: 'active', daysAgo: 18,
    skills: ['React', 'TypeScript', 'Next.js'],
    description: p('Phát triển giao diện quản trị cho hệ thống quản lý kho của khách hàng bán lẻ.')
      + ul('Xây dựng màn hình với React, TypeScript và Next.js', 'Phối hợp với designer trên Figma', 'Viết test với Vitest và Playwright'),
  },
  dataEngineer: {
    title: 'Data Engineer', department: 'data', owner: 'nam', locationType: 'hybrid',
    salary: [28_000_000, 42_000_000], status: 'active', daysAgo: 15,
    skills: ['Python', 'Apache Spark', 'Airflow', 'SQL'],
    description: p('Xây dựng pipeline dữ liệu cho kho dữ liệu doanh nghiệp, phục vụ báo cáo và mô hình học máy.')
      + ul('Thiết kế luồng ETL/ELT với Airflow và Spark', 'Mô hình hoá dữ liệu trên PostgreSQL và BigQuery', 'Giám sát chất lượng dữ liệu'),
  },
  mlEngineer: {
    title: 'Machine Learning Engineer', department: 'data', owner: 'nam', locationType: 'onsite',
    salary: [35_000_000, 55_000_000], status: 'active', daysAgo: 12,
    skills: ['Python', 'PyTorch', 'MLOps'],
    description: p('Huấn luyện và triển khai mô hình gợi ý sản phẩm cho ứng dụng di động có hơn 2 triệu người dùng.')
      + ul('Huấn luyện mô hình với PyTorch', 'Đưa mô hình vào vận hành (MLOps, giám sát drift)', 'Làm việc cùng Data Engineer và Product'),
  },
  qa: {
    title: 'QA Automation Engineer', department: 'qa', owner: 'maianh', locationType: 'onsite',
    salary: [18_000_000, 28_000_000], status: 'active', daysAgo: 9,
    skills: ['Playwright', 'Selenium', 'API Testing'],
    description: p('Xây dựng bộ kiểm thử tự động cho ứng dụng ngân hàng số.')
      + ul('Viết test end-to-end với Playwright', 'Kiểm thử API và tích hợp CI', 'Phối hợp với dev để tái hiện lỗi'),
  },
  devops: {
    title: 'DevOps Engineer', department: 'eng', owner: 'thu', locationType: 'hybrid',
    salary: [30_000_000, 40_000_000], status: 'draft', daysAgo: 2,
    skills: ['Kubernetes', 'Terraform', 'AWS'],
    description: p('Vận hành hạ tầng Kubernetes trên AWS cho các sản phẩm của công ty (đang soạn).'),
  },
};

// stage: the current status. path: statuses passed through, oldest first (for history and the funnel).
// score: [skills, experience, education] of a completed AI screening, or null.
const c = (key, name, title, years, skills, extra = {}) => ({ key, name, title, years, skills, ...extra });
export const CANDIDATES = {
  ducanh: c('ducanh', 'Phạm Đức Anh', 'Backend Developer', 5, ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'], { email: 'ducanh.pham@mail.demo' }),
  lan: c('lan', 'Hoàng Thị Lan', 'Senior Java Developer', 6, ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL'], { email: 'lan.hoang@mail.demo' }),
  tung: c('tung', 'Bùi Văn Tùng', 'Backend Engineer', 4, ['Java', 'Spring Boot', 'MySQL'], { email: 'tung.bui@mail.demo' }),
  long: c('long', 'Vũ Thành Long', 'Senior Backend Engineer', 7, ['Java', 'Kafka', 'PostgreSQL'], { email: 'long.vu@mail.demo' }),
  chau: c('chau', 'Ngô Minh Châu', 'Frontend Developer', 2, ['React', 'JavaScript'], { email: 'chau.ngo@mail.demo' }),
  vy: c('vy', 'Đỗ Khánh Vy', 'Frontend Developer', 3, ['React', 'TypeScript'], { email: 'vy.do@mail.demo' }),
  giabao: c('giabao', 'Trương Gia Bảo', 'UI Engineer', 4, ['React', 'TypeScript', 'Next.js'], { email: 'giabao.truong@mail.demo' }),
  tam: c('tam', 'Lý Thanh Tâm', 'Frontend Developer', 2, ['Vue.js', 'JavaScript'], { email: 'tam.ly@mail.demo' }),
  viet: c('viet', 'Mai Quốc Việt', 'Fullstack Developer', 5, ['React', 'Node.js', 'TypeScript'], { email: 'viet.mai@mail.demo' }),
  han: c('han', 'Vương Ngọc Hân', 'Frontend Developer', 1, ['React', 'HTML/CSS'], { email: 'han.vuong@mail.demo' }),
  danh: c('danh', 'Đinh Công Danh', 'Web Developer', 3, ['Angular', 'TypeScript'], { email: 'danh.dinh@mail.demo' }),
  trang: c('trang', 'Tạ Thu Trang', 'Frontend Developer', 4, ['React', 'Redux', 'TypeScript'], { email: 'trang.ta@mail.demo' }),
  minh: c('minh', 'Phan Nhật Minh', 'Frontend Engineer', 3, ['React', 'Next.js'], { email: 'minh.phan@mail.demo' }),
  ngoc: c('ngoc', 'Hồ Bảo Ngọc', 'Frontend Developer', 2, ['React', 'TypeScript'], { email: 'ngoc.ho@mail.demo' }),
  dung: c('dung', 'Kiều Anh Dũng', 'Senior Frontend Engineer', 6, ['React', 'TypeScript', 'Next.js'], { email: 'dung.kieu@mail.demo' }),
  duyen: c('duyen', 'Lâm Mỹ Duyên', 'Frontend Developer', 2, ['React'], { email: 'duyen.lam@mail.demo' }),
  vinh: c('vinh', 'Trần Quang Vinh', 'Data Engineer', 4, ['Python', 'Apache Spark', 'SQL'], { email: 'vinh.tran@mail.demo' }),
  my: c('my', 'Nguyễn Thảo My', 'Data Engineer', 3, ['Python', 'Airflow', 'SQL'], { email: 'my.nguyen@mail.demo' }),
  anh: c('anh', 'Cao Ngọc Ánh', 'Senior Data Engineer', 6, ['Python', 'Apache Spark', 'Airflow'], { email: 'anh.cao@mail.demo' }),
  khoa: c('khoa', 'Lê Minh Khoa', 'Machine Learning Engineer', 3, ['Python', 'PyTorch'], { email: 'khoa.le@mail.demo' }),
  thao: c('thao', 'Đoàn Phương Thảo', 'AI Engineer', 4, ['Python', 'PyTorch', 'MLOps'], { email: 'thao.doan@mail.demo' }),
  huong: c('huong', 'Ngô Thanh Hương', 'QA Engineer', 3, ['Playwright', 'Selenium', 'API Testing'], { email: 'huong.ngo@mail.demo' }),
  quan: c('quan', 'Phùng Minh Quân', 'Tester', 2, ['Selenium', 'Postman'], { email: 'quan.phung@mail.demo' }),
};

// [candidate, job, current status, statuses passed, AI scores or null, days since applying]
export const APPLICATIONS = [
  ['ducanh', 'backend', 'interview', ['applied', 'screening', 'interview'], [86, 82, 80], 14],
  ['lan', 'backend', 'interview', ['applied', 'screening', 'interview'], [90, 88, 78], 16],
  ['tung', 'backend', 'interview', ['applied', 'screening', 'interview'], [80, 72, 70], 12],
  ['long', 'backend', 'hired', ['applied', 'screening', 'interview', 'offer', 'hired'], [92, 90, 80], 20],
  ['chau', 'frontend', 'applied', ['applied'], null, 1],
  ['vy', 'frontend', 'screening', ['applied', 'screening'], null, 6],
  ['giabao', 'frontend', 'screening', ['applied', 'screening'], null, 6],
  ['tam', 'frontend', 'screening', ['applied', 'screening'], null, 5],
  ['viet', 'frontend', 'screening', ['applied', 'screening'], null, 5],
  ['han', 'frontend', 'screening', ['applied', 'screening'], null, 4],
  ['danh', 'frontend', 'screening', ['applied', 'screening'], null, 4],
  ['trang', 'frontend', 'screening', ['applied', 'screening'], [84, 78, 70], 8],
  ['minh', 'frontend', 'screening', ['applied', 'screening'], [76, 66, 72], 7],
  ['ngoc', 'frontend', 'screening', ['applied', 'screening'], null, 3],
  ['dung', 'frontend', 'interview', ['applied', 'screening', 'interview'], [91, 89, 75], 10],
  ['duyen', 'frontend', 'cancelled', ['applied', 'cancelled'], null, 9],
  ['vinh', 'dataEngineer', 'screening', ['applied', 'screening'], [80, 70, 60], 7],
  ['my', 'dataEngineer', 'screening', ['applied', 'screening'], [80, 70, 60], 6],
  ['anh', 'dataEngineer', 'offer', ['applied', 'screening', 'interview', 'offer'], [88, 92, 80], 13],
  ['khoa', 'mlEngineer', 'screening', ['applied', 'screening'], [80, 70, 60], 5],
  ['thao', 'mlEngineer', 'screening', ['applied', 'screening'], [80, 70, 60], 4],
  ['quan', 'qa', 'screening', ['applied', 'screening'], [52, 48, 60], 8],
];

export const AI_REASONING = {
  match: (c, job) => `${c.name} có ${c.years} năm kinh nghiệm ở vị trí ${c.title}, đáp ứng phần lớn kỹ năng chính của tin ${job.title}.`,
  weak: (c, job) => `${c.name} còn thiếu kinh nghiệm thực tế với các công nghệ chính mà tin ${job.title} yêu cầu.`,
};

// Interviews. "past" is a completed onsite round with a scorecard to write; "room" is today's online round.
export const INTERVIEWS = {
  lanOnsite: { application: 'lan:backend', interviewer: 'thu', type: 'onsite', location: 'Phòng họp Sông Hồng, tầng 8, 25 Láng Hạ, Hà Nội', status: 'completed', hoursFromNow: -26 },
  tungRoom: { application: 'tung:backend', interviewer: 'thu', type: 'online', status: 'scheduled', minutesFromNow: -5 },
};

// AI usage of Lam Sơn this month, for the cost block. gemini-3.5-flash is priced; the embedding model is not yet.
export const AI_USAGE = [
  ['cv_parsing', 'gemini-3.5-flash', 412_000, 96_000, 38],
  ['cv_scoring', 'gemini-3.5-flash', 1_240_000, 186_000, 52],
  ['job_parsing', 'gemini-3.5-flash', 58_000, 21_000, 6],
  ['embedding', 'text-embedding-3-small', 920_000, 0, 61],
];
export const MODEL_PRICES = [['gemini-3.5-flash', 0.3, 2.5]];

export const appId = (candidate, job) => demoId(`application:${candidate}:${job}`);
