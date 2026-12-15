// GĐ1 — several companies on one platform, and the company-admin (org_admin) portal. CHECKLIST.md 1.1–1.11.
import { CANDIDATES, HAI_DANG, PASSWORD, demoId } from '../demo/data.mjs';
import { ADMIN, Recorder, pause, say, step, type } from './lib.mjs';

export async function recordGd1(browser) {
  const rec = new Recorder(browser, 'gd1');
  const ha = HAI_DANG.newOrgAdmin;
  const khai = HAI_DANG.newRecruiter;

  let page = await rec.guest('/');
  await step(page, 'Giai đoạn 1 — Nhiều doanh nghiệp trên một nền tảng, mỗi doanh nghiệp có quản trị viên riêng', 4500);
  await page.goto('/recruiter-management');
  await step(page, 'Chưa đăng nhập mà mở trang quản trị → hệ thống chuyển về trang đăng nhập');

  page = await rec.staff('admin', ADMIN.email, ADMIN.password);
  await page.waitForURL(/\/dashboard$/);
  await page.goto('/user-management');
  await step(page, 'Quản trị hệ thống tạo tài khoản quản trị cho Công ty TNHH Dữ liệu Hải Đăng');
  await page.getByRole('button', { name: 'Thêm người dùng', exact: true }).click();
  await page.getByRole('combobox', { name: /Vai trò/ }).selectOption('org_admin');
  await type(page.getByRole('textbox', { name: /Họ và tên/ }), ha.name);
  await type(page.getByRole('textbox', { name: /^Email/ }), ha.email);
  await page.getByLabel(/^Mật khẩu/).fill(PASSWORD);
  await step(page, 'Vai trò "Quản trị tổ chức" bắt buộc chọn doanh nghiệp');
  await page.getByRole('combobox', { name: /Tổ chức/ }).selectOption(demoId('org:haidang'));
  await pause(page);
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  await page.getByRole('heading', { name: 'Thêm người dùng' }).waitFor({ state: 'hidden' });
  await type(page.getByRole('textbox', { name: 'Tìm người dùng' }), 'Trần Thu Hà');
  await step(page, 'Tài khoản mới mang nhãn "Quản trị tổ chức · Công ty TNHH Dữ liệu Hải Đăng"');
  await page.goto('/department-management');
  await step(page, 'Quản trị hệ thống thấy phòng ban của mọi doanh nghiệp, mỗi dòng ghi rõ thuộc công ty nào');

  page = await rec.staff('admin', ha.email, PASSWORD);
  await step(page, 'Quản trị viên doanh nghiệp đăng nhập nhầm cổng Admin → bị từ chối');

  page = await rec.staff('org_admin', ha.email, PASSWORD);
  await page.waitForURL(/\/department-management$/);
  await step(page, 'Đăng nhập đúng vai trò: chỉ thấy phòng ban của Hải Đăng, không có mục quản lý người dùng toàn hệ thống');

  await page.goto('/recruiter-management');
  await say(page, 'Quản trị viên Hải Đăng thêm nhà tuyển dụng cho phòng Phân tích dữ liệu');
  await page.getByRole('button', { name: 'Thêm nhà tuyển dụng', exact: true }).click();
  await type(page.getByRole('textbox', { name: /Họ và tên/ }), khai.name);
  await type(page.getByRole('textbox', { name: /^Email/ }), khai.email);
  await page.getByLabel(/^Mật khẩu/).fill(PASSWORD);
  await page.getByRole('combobox', { name: /Phòng ban/ }).selectOption(demoId('dept:haidang:analytics'));
  await type(page.getByRole('textbox', { name: /Chức vụ/ }), khai.position);
  await step(page, 'Danh sách phòng ban chỉ gồm phòng ban của Hải Đăng');
  await page.getByRole('button', { name: 'Tạo', exact: true }).click();
  await page.getByRole('heading', { name: 'Thêm nhà tuyển dụng mới' }).waitFor({ state: 'hidden' });
  await pause(page);

  await page.goto('/jobs');
  await say(page, 'Tạo tin tuyển dụng "Data Analyst"');
  await page.getByRole('button', { name: 'Tạo tin tuyển dụng', exact: true }).first().click();
  const owner = page.getByRole('combobox', { name: /Người phụ trách/ });
  await owner.selectOption(await owner.locator('option', { hasText: khai.name }).getAttribute('value'));
  await type(page.getByPlaceholder('Ví dụ: Senior Frontend Developer'), HAI_DANG.newJob.title);
  await type(page.getByRole('textbox', { name: 'Mô tả công việc' }), HAI_DANG.newJob.description);
  await step(page, 'Tin được giao cho nhà tuyển dụng vừa thêm phụ trách');
  await page.getByRole('button', { name: 'Tiếp tục không dùng AI', exact: true }).click();
  await pause(page);
  await page.getByRole('button', { name: 'Lưu tin', exact: true }).click();
  await pause(page, 2500);
  await page.reload();
  await step(page, 'Danh sách chỉ có tin của Hải Đăng — tin của doanh nghiệp khác không hiện');

  await page.goto('/ai-configuration');
  await step(page, 'Mỗi doanh nghiệp tự cấu hình tiêu chí chấm CV bằng AI');
  await page.locator('main button[aria-haspopup]').last().click();
  await page.getByRole('menuitem', { name: 'Đặt làm mặc định' }).click();
  await step(page, 'Đặt "Ưu tiên kinh nghiệm" làm mặc định — chỉ áp dụng cho Hải Đăng');

  await page.goto(`/jobs/${demoId('job:backend')}/kanban`);
  await step(page, 'Thử mở thẳng đường dẫn Kanban của Công ty Lam Sơn → "Không tìm thấy trang", không lộ dữ liệu', 4000);

  page = await rec.staff('admin', ADMIN.email, ADMIN.password);
  await page.waitForURL(/\/dashboard$/);
  await page.goto('/user-management');
  await type(page.getByRole('textbox', { name: 'Tìm người dùng' }), 'Trần Thu Hà');
  const row = page.getByRole('row').filter({ hasText: ha.email });
  await row.getByRole('button', { name: 'Tùy chọn', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Chỉnh sửa', exact: true }).click();
  await page.getByRole('combobox', { name: /Tổ chức/ }).selectOption(demoId('org:lamson'));
  await step(page, 'Điều chuyển nhân sự: Quản trị hệ thống chuyển chị Thu Hà sang Công ty Lam Sơn');
  await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
  await pause(page, 2500);

  page = await rec.staff('org_admin', ha.email, PASSWORD);
  await page.waitForURL(/\/department-management$/);
  await step(page, 'Đăng nhập lại: chị Thu Hà giờ chỉ thấy dữ liệu của Lam Sơn', 4000);

  page = await rec.candidate(CANDIDATES.ducanh.email, PASSWORD);
  await page.goto('/user-management');
  await step(page, 'Ứng viên thử mở trang quản trị → được đưa về trang chủ', 4000);

  return rec.finish();
}
