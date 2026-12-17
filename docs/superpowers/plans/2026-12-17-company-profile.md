# Company Profile Implementation Plan

> **For agentic workers:** implement task by task with TDD. Steps use checkbox (`- [ ]`) syntax for tracking. If a step cannot be done
> as written, stop and report; do not change the scope.

**Goal:** an organization admin edits their company's details at `/company-profile`, and candidates see the public part on the job
detail page.

**Architecture:** seven nullable columns on `organizations`; `PATCH /organizations/me` scoped by the DB-resolved caller; `GET
/job-postings/:id` adds a public subset of the organization. On the web, the mock page becomes a controlled form calling a server
action, and the job detail page gets a company card.

**Tech Stack:** NestJS 11, Prisma 7, class-validator 0.14, Next.js 16, React 19, Jest (api), Vitest + Testing Library (web), Playwright.

**Spec:** [`../specs/2026-12-17-company-profile-design.md`](../specs/2026-12-17-company-profile-design.md)

## Global Constraints

- Branch `feat/company-profile`, cut from `origin/dev` after PR 88 is merged. Never commit on `dev` or `main`.
- Commits: `type(scope): subject`, imperative, lower case, no trailing period, at most 72 characters, ending with the attribution
  trailer the session prescribes. One commit per task unless the task says otherwise.
- User-facing strings are Vietnamese, copied verbatim from the spec. Code, comments and log messages are English.
- Component tests query by role and visible text, never by class or test id.
- Do not edit `libs/backend/database/src/generated/prisma` by hand; run `npx prisma generate --config libs/backend/database/prisma.config.ts`.
- Never touch the dev database or the `ats-*` containers. Migrations and browser tests run only on `docker-compose.test.yml`.
- No new dependency. Do not read or print `.env`.
- Do not stage `CLAUDE.md`, `AGENTS.md`, `.claude/`, `docs/audit/2026-12-16-production-readiness.md` or
  `docs/tasks/gd2-parallel-execution/manual-testing/seed-output.txt`.

## Review Focus

1. The API refuses a save: the form shows the reason and keeps every character the user typed (Tasks 4 and 7).
2. A website value such as `javascript:alert(1)` never gets stored, and would not become a link if it were
   (Tasks 2 and 6).
3. A company with only a name: the job page shows the name and no empty rows or labels (Task 6).
4. A description containing HTML is shown as text; a long unbroken word wraps (Task 6; wrapping is checked by eye in Task 7).
5. A job payload without `organization` (web deployed before the API) still renders the job page (Task 6).

## Order

Tasks 1 and 2 first, in order. Then Tasks 3 (only `apps/api`) and 4 (only `apps/web`) can run in parallel. Task 5 needs 4. Task 6 needs 3
and runs after 5. Task 7 is last. The generated Prisma client is git-ignored, so a separate worktree needs its own `prisma generate`.

## Before Task 1

`git status --short` shows only the files listed under "Do not stage". The mock-interview copy fix (`DifficultySelector`) is already committed on
this branch: `git log --oneline origin/dev..HEAD` lists it. If either is not true, stop and report.

---

### Task 1: Let a DTO send its own error text (API)

**Files:**
- Create: `apps/api/src/common/validation/validation-messages.ts` and `validation-messages.spec.ts`
- Modify: `apps/api/src/main.ts` (move `VALIDATION_MESSAGES` and `collectValidationMessages` out; importing `main.ts` starts the server,
  so they cannot be tested there)

**Interfaces — Produces:**

```ts
/** Put on a decorator (`context: USER_MESSAGE`) whose `message` is written for the person filling in the form. */
export const USER_MESSAGE = { userMessage: true } as const;
export const validationPipeOptions: ValidationPipeOptions; // whitelist, forbidNonWhitelisted, exceptionFactory, as in main.ts today
```

- [ ] **Step 1: Write the failing tests.** Run `new ValidationPipe(validationPipeOptions).transform(body, { type: 'body', metatype: Dto })`
  with two small DTOs in the spec file, and assert the `BadRequestException` message exactly.

```ts
it('uses the text of a decorator that opts in', …)     // 'Dữ liệu không hợp lệ: Email không hợp lệ'
it('reports one text per field when several opted-in checks fail', …)
//   @IsNotEmpty nearest the property, then @MaxLength; value null → only the @IsNotEmpty text
it('keeps the generic text for every other decorator', …)   // 'Dữ liệu không hợp lệ: email phải là email hợp lệ'
it('ignores a message that did not opt in', …)              // @IsEmail({}, { message: 'must be an email' }) → generic text
it('keeps the path of a nested field', …)                   // 'Dữ liệu không hợp lệ: items.0.name không được để trống'
it('refuses an unknown key', …)                             // 'Dữ liệu không hợp lệ: role không được phép gửi lên'
```

- [ ] **Step 2: Run and see them fail.** `npx nx test api --runInBand --testPathPatterns=validation-messages`. Expected: FAIL, the module does
  not exist.
- [ ] **Step 3: Implement.** Move the code unchanged, then: when any failed constraint of a field has `error.contexts?.[name]?.userMessage`,
  return only the first such `error.constraints[name]` for that field, without the field path. `main.ts` uses
  `new ValidationPipe(validationPipeOptions)`.
- [ ] **Step 4: Run the tests again.** Expected: PASS. `npx nx lint api` → 0 errors.
- [ ] **Step 5: Commit.** `feat(api): let a dto send its own validation text`

---

### Task 2: Store and update the company profile (API)

**Files:**
- Modify: `libs/shared/types/src/lib/interfaces/organizations/organizations.interface.ts`
- Modify: `libs/backend/database/prisma/schema.prisma` (model `Organization`)
- Create: `libs/backend/database/prisma/migrations/20261217090000_add_organization_profile/migration.sql`
- Modify: `apps/api/src/app/organizations/dto/organization.dto.ts`, `organizations.service.ts`, `organizations.controller.ts`
- Test: create `apps/api/src/app/organizations/dto/organization.dto.spec.ts` and `organizations.controller.spec.ts`; extend
  `organizations.service.spec.ts`

**Interfaces — Consumes:** `USER_MESSAGE`, `validationPipeOptions` from Task 1.

**Interfaces — Produces:**

```ts
// @ats-platform/types
export const COMPANY_INDUSTRIES = [
  'Công nghệ thông tin', 'Tài chính - Ngân hàng', 'Y tế - Chăm sóc sức khỏe', 'Giáo dục - Đào tạo',
  'Sản xuất - Chế tạo', 'Thương mại điện tử', 'Khác',
] as const;
export interface IOrganizationProfile extends IOrganizationOption {
  taxCode: string | null; industry: string | null; description: string | null; address: string | null;
  phone: string | null; email: string | null; website: string | null;
}
export type IPublicOrganization =
  Pick<IOrganizationProfile, 'name' | 'industry' | 'description' | 'address' | 'website'>;

// organization.dto.ts
export class UpdateMyOrganizationDto {
  name?: string; taxCode?: string | null; industry?: string | null; description?: string | null;
  address?: string | null; phone?: string | null; email?: string | null; website?: string | null;
}

// organizations.service.ts
updateMine(caller: TenantCaller, dto: UpdateMyOrganizationDto): Promise<IOrganizationProfile & {...existing summary fields}>
```

- [ ] **Step 1: Write the failing DTO tests.** Send every payload through `new ValidationPipe(validationPipeOptions).transform(payload, { type:
  'body', metatype: UpdateMyOrganizationDto })`, as a request would go. Accepted: assert the returned value. Refused: assert the exact
  exception message, which is `Dữ liệu không hợp lệ: ` plus the text in the comment.

```ts
it('accepts an empty body', …)                     // no errors
it('accepts a full profile', …)                    // no errors; values unchanged
it('trims text', …)                                // { name: '  Beta  ' } → name 'Beta'
it.each(['taxCode','industry','description','address','phone','email','website'])
  ('turns a blank %s into null', …)                // '   ' → null, no errors
it.each([['', 'Nhập tên công ty'], ['   ', 'Nhập tên công ty'], [null, 'Nhập tên công ty'],
         ['a'.repeat(201), 'Tên công ty tối đa 200 ký tự']])('refuses the name %j', …)
it('accepts a name of exactly 200 characters', …)
it.each(['0312345678', '0312345678-001'])('accepts tax code %s', …)
it.each(['031234567', '03123456789', '0312345678-01', '031234567a'])('refuses tax code %s', …)
it('refuses an industry outside the list', …)      // 'Nông nghiệp' → 'Lĩnh vực hoạt động không có trong danh sách'
it.each([['description', 2000, 'Giới thiệu tối đa 2000 ký tự'], ['address', 300, 'Địa chỉ tối đa 300 ký tự']])
  ('limits %s to %i characters', …)                // at the limit: ok; one more: the message
it.each(['028 1234 5678', '+84 (28) 1234-5678'])('accepts phone %s', …)
it.each(['1234567', 'gọi lễ tân'])('refuses phone %s', …)          // 'Số điện thoại không hợp lệ'
it('refuses a malformed email', …)                 // 'tuyendung@' → 'Email không hợp lệ'
it('adds https:// to a bare domain', …)            // 'congty.vn/tuyen-dung' → 'https://congty.vn/tuyen-dung'
it('keeps an http address', …)                     // 'http://congty.vn' unchanged
it.each(['javascript:alert(1)', 'javascript://congty.vn/%0aalert(1)', 'data:text/html,x', 'ftp://congty.vn',
         'https://google.com@evil.vn', 'https://xn--abc.vn', 'không phải link', `https://congty.vn/${'a'.repeat(300)}`])
  ('refuses website %s', …)                        // 'Website không hợp lệ'
it('refuses an organizationId', …)                 // 'organizationId không được phép gửi lên'
it('lists one text per refused field', …)          // { email: 'x', phone: '1' } → both texts, joined by '; '
```

- [ ] **Step 2: Write the failing service and controller tests.**

```ts
// service
it("updates only the caller's organization and returns the profile", …)
//   updateMine(callerOf(UserRole.org_admin), { name: 'Beta', website: null })
//   prisma.organization.update called with objectContaining({ where: { organizationId: 'org-1' }, data: { name: 'Beta', website: null } })
//   its `select` has taxCode, industry, description, address, phone, email, website all true
it('changes nothing for a missing body', …)        // updateMine(caller, undefined) → update called with data {}
it('refuses a caller with no organization', …)     // callerOf(UserRole.admin) → ForbiddenException, update not called
it('reads the profile fields in findMine', …)      // findUnique's select has taxCode: true and website: true
it('keeps the profile fields out of the list', …)  // findAll's select has no taxCode

// controller
it('lets only an organization admin update the company', …)
//   Reflect.getMetadata(ROLES_KEY, OrganizationsController.prototype.updateMine) → [UserRole.org_admin]
```

- [ ] **Step 3: Run and see them fail.** `npx nx test api --runInBand --testPathPatterns=organizations`. Expected: FAIL, because
  `UpdateMyOrganizationDto` and `updateMine` do not exist. The 8 existing tests still pass once the file compiles.

- [ ] **Step 4: Add the types, the schema fields and the migration.** The seven Prisma fields are `String?` with
  `@map("tax_code")` for `taxCode`; the other names match their column. Migration:

```sql
-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "address" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "industry" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "tax_code" TEXT,
ADD COLUMN     "website" TEXT;
```

  Then run the generate command from Global Constraints.

- [ ] **Step 5: Implement the DTO, service and route.**
  - Every decorator with a text from the spec's table passes `{ message, context: USER_MESSAGE }`; `@IsNotEmpty` sits nearest to `name`.
  - One shared transform trims and turns `''` into `null` for the seven optional fields; `name` is only trimmed. `name` uses
    `@ValidateIf((dto) => dto.name !== undefined)` so that an explicit `null` is refused; the others use `@IsOptional()`.
  - `website`: after trimming, prepend `https://` when the value has no `://`; then
    `@IsUrl({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true })` and `@MaxLength(300)`, both with the
    message `Website không hợp lệ`, plus a check that `new URL(value)` does not throw, with the same message (`@ValidateBy` or a small
    custom decorator in the same file). `email` uses `@IsEmail` and `@MaxLength(254)`, both with `Email không hợp lệ`.
  - Service: a new `organizationProfile` select (the existing summary plus the seven fields) used by `findOne` and `updateMine`; `updateMine` passes `data: { ...dto }`;
    `create` and `findAll` keep `organizationSummary`. Update the class comment, which says there is no update.
  - Controller: `@Roles(UserRole.org_admin) @Patch('me')`, with Swagger decorators in the style of the neighbours.

- [ ] **Step 6: Run the tests again.** Same command. Expected: PASS. Then `npx nx lint api` → 0 errors.

- [ ] **Step 7: Commit.** `feat(api): let organization admins update their company`

---

### Task 3: Send the public company details with a job posting (API)

**Files:**
- Modify: `apps/api/src/common/utils/include-options.util.ts`, `apps/api/src/app/job-postings/job-postings.service.ts` (`findOne`)
- Test: `apps/api/src/app/job-postings/job-postings.service.spec.ts` (block `viewer-specific job posting relations`)

**Interfaces:**
- Consumes: the Prisma fields from Task 2.
- Produces: `publicOrganizationSelect = { name, industry, description, address, website: true } satisfies Prisma.OrganizationSelect`,
  and `organization: IPublicOrganization` in the `GET /job-postings/:id` response.

- [ ] **Step 1: Change the tests.** The two `toEqual` assertions in the `describe.each(['findAll', 'findOne'])` block expect
  `organization: { select: publicOrganizationSelect }` in addition when `method` is `findOne`, and no `organization` key for
  `findAll`. Add one test:

```ts
it('exposes no tax code, phone or email of the company', () => {
  expect(publicOrganizationSelect).toEqual({ name: true, industry: true, description: true, address: true, website: true });
});
```

- [ ] **Step 2: Run and see them fail.** `npx nx test api --runInBand --testPathPatterns=job-postings.service`. Expected: the file
  fails to compile, because `publicOrganizationSelect` does not exist.
- [ ] **Step 3: Implement.** In `findOne`, spread `jobPostingIncludeFor(viewer)` and add the `organization` select. Do not change
  `jobPostingIncludeFor`, which the list also uses.
- [ ] **Step 4: Run the tests again.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(api): include public company details in a job posting`

---

### Task 4: Make the company page save (web)

**Files:**
- Modify: `apps/web/src/servers/organizations/organizations.action.ts`, `apps/web/src/app/(admin)/company-profile/page.tsx`
- Rewrite: `apps/web/src/app/(admin)/company-profile/CompanySettingsClient.tsx` and its `.test.tsx` (the current tests pin the mock)
- Create: `apps/web/src/servers/organizations/organizations.action.test.ts`, `apps/web/src/app/(admin)/company-profile/page.test.tsx`
- Delete: `apps/web/src/legacy/app/(admin)/company-profile/page.tsx`

**Interfaces:**
- Consumes: `IOrganizationProfile`, `COMPANY_INDUSTRIES`, `PATCH /organizations/me`.
- Produces:

```ts
export type CompanyProfileInput = Record<
  'name' | 'taxCode' | 'industry' | 'description' | 'address' | 'phone' | 'email' | 'website', string>;
export type CompanyProfileState = { success: boolean; message: string; organization?: IOrganizationProfile };
export async function updateMyOrganizationAction(input: CompanyProfileInput): Promise<CompanyProfileState>;
export async function getCurrentOrganizationAction(): Promise<IOrganizationProfile | null>; // type widened, same request
export function CompanySettingsClient({ organization }: { organization: IOrganizationProfile })
```

- [ ] **Step 1: Write the failing action tests** (mock `@/lib/http` and `next/cache` as `departments.action.test.ts` does).

```ts
it('sends the form to the caller’s own organization and refreshes every layout', …)
//   http.patch called with ('/organizations/me', input); revalidatePath called with ('/', 'layout')
//   result { success: true, message: 'Đã lưu thông tin công ty', organization: <response data> }
it('asks for a name without calling the API', …)   // name '   ' → { success: false, message: 'Nhập tên công ty' }
it('returns the reason the API gives', …)          // rejected with response.data.message → that message, success false, no revalidate
it('falls back to a general message', …)           // rejected with no response → 'Không lưu được thông tin công ty. Thử lại.'
```

- [ ] **Step 2: Write the failing form tests** (mock `updateMyOrganizationAction`).

```ts
it('shows the saved values under their labels', …)
//   h1 'Thông tin công ty'; fields Tên công ty, Mã số thuế, Lĩnh vực hoạt động (combobox), Giới thiệu, Địa chỉ,
//   Số điện thoại, Email, Website; text 'Ứng viên xem được tên, lĩnh vực, giới thiệu, địa chỉ và website.'
it('shows empty fields for a company that has only a name', …)     // every other field has value ''
it('no longer shows made-up figures or a logo upload', …)          // no 'Nhân viên', no '524', no 'Tải ảnh lên'
it('saves the edited values and shows what the API stored', …)
//   type 'congty.vn' in Website, API answers 'https://congty.vn' → action got website 'congty.vn', field shows
//   'https://congty.vn', role status says 'Đã lưu thông tin công ty'
it('keeps what the user typed when the save is refused', …)
//   action → { success: false, message: 'Dữ liệu không hợp lệ: Email không hợp lệ' } → role alert shows it, both edited fields keep text
it('clears the previous message when the user edits again', …)
it('locks the fields and the button while saving', …)              // 'Đang lưu…' and 'Tên công ty' disabled until the action resolves
it('sends a malformed email on to the API', …)                     // 'tuyendung@' → the action is called (no browser bubble)

// page.test.tsx
it('renders the form with the caller’s organization', …)
it('answers not found when there is no organization', …)           // action → null; mocked notFound called
it('renders the same form for the legacy interface', …)            // cookie talentai-ui=legacy → h1 'Thông tin công ty', one textbox 'Website'
```

- [ ] **Step 3: Run and see them fail.** `npm run test:web -- company-profile organizations.action`. Expected: FAIL.
- [ ] **Step 4: Implement.**
  - The form keeps its eight values in one `useState<CompanyProfileInput>` (`null` becomes `''`) and submits from `onSubmit` with
    `preventDefault` inside `useTransition`. No `<form action>`: React 19 would reset the fields after a refused save.
  - `name` is marked `required` (the `*` and the attribute); `maxLength` follows the spec (200, 2000, 300, 300 and 254). `website` is `type="text"` with
    `inputMode="url"`, because `type="url"` refuses `congty.vn` before the API can complete it. The form has `noValidate`, so every message comes
    from the action. `email` keeps `type="email"` for the phone keyboard. A `<fieldset disabled={pending}>` locks the fields while saving.
  - The industry select starts with an empty option, "Chọn lĩnh vực".
  - Success uses `role="status"`, failure `role="alert"`, next to the button. Reuse `Section`, `Surface`, `Field`, `Input`,
    `Select`, `Textarea`, `Button`, `PageToolbar`; rows as in the spec's layout table.
  - `page.tsx` reads `getCurrentOrganizationAction()`, calls `notFound()` for `null`, and no longer branches on the UI variant.
- [ ] **Step 5: Run the tests again**, then `npm run typecheck:web` and `npm run lint:web`. Expected: PASS, 0 errors.
- [ ] **Step 6: Commit.** `feat(web): save company details from the company page`

---

### Task 5: Open the page to organization admins (web)

**Files:**
- Modify: `apps/web/src/lib/role-policy.ts`, `apps/web/src/components/shell/staff-nav.ts`
- Test: `apps/web/src/lib/role-policy.test.ts`, `apps/web/src/components/shell/staff-nav.test.ts`,
  `apps/web/src/components/shell/StaffShell.test.tsx` (line 133 pins the org admin's three items), `apps/web/src/proxy.test.ts`

**Interfaces — Consumes:** the route from Task 4.

- [ ] **Step 1: Write the failing tests.**

```ts
// role-policy
it.each([['org_admin', true], ['admin', false], ['recruiter', false], ['candidate', false], [undefined, false]])
  ('company page for %s: %s', …)                   // mayVisit(role, '/company-profile')
it('still requires a session for the company page', …)   // privatePaths contains '/company-profile'

// staff-nav: org_admin's admin group is exactly, in this order:
//   /company-profile 'Thông tin công ty', /department-management, /recruiter-management, /ai-configuration
// admin keeps its eight items, unchanged. The breadcrumb of /company-profile is 'Thông tin công ty'.
// The unique-icon test also covers staffNav('org_admin').
// StaffShell: the org admin's links are 'Thông tin công ty', 'Phòng ban', 'Nhà tuyển dụng', 'Cấu hình AI'.

// proxy: add '/company-profile' to organizationPaths; a new case: admin opening it is redirected to /dashboard
```

- [ ] **Step 2: Run and see them fail.** `npm run test:web -- role-policy proxy components/shell`. Expected: FAIL.
- [ ] **Step 3: Implement.** Remove `/company-profile` from `platformAdmin` and give it only to `org_admin` (a separate constant,
  also added to `privatePaths`). Add the nav item with the `Landmark` icon before `/department-management`, and remove the separate
  `company-profile` line from `TOP_LEVEL`, which the nav item now covers.
- [ ] **Step 4: Run the tests again.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(web): give organization admins the company page`

---

### Task 6: Show the company on the job detail page (web)

**Files:**
- Modify: `apps/web/src/types/interfaces/job-posting.interface.ts` (add `organization?: IPublicOrganization`)
- Create: `apps/web/src/components/public/jobs/detail/CompanyCard.tsx` and `CompanyCard.test.tsx`
- Modify: `JobDetailSidebar.tsx`, `JobDetailHero.tsx` in the same folder, and their tests

**Interfaces — Produces:** `export function CompanyCard({ organization }: { organization: IPublicOrganization })`

- [ ] **Step 1: Write the failing tests.**

```ts
// CompanyCard
it('shows the company’s details', …)
//   heading level 2 with the name; industry, description and address as text; link named 'congty.vn' with
//   href 'https://congty.vn/tuyen-dung', target '_blank', rel 'noopener noreferrer nofollow'
it('shows only the name when nothing else is filled in', …)        // no link; no 'null' text
it.each(['https://xn--abc.vn', 'javascript:alert(1)', 'congty.vn'])
  ('leaves out the website %s instead of failing', …)               // the name is shown; no link
it('shows HTML in the description as text', …)                     // '<b>Beta</b>' is found literally; no <b> element
// JobDetailSidebar
it('puts the company before the department', …)                    // compareDocumentPosition of the two names
it('has no company card when the posting carries no company', …)
// JobDetailHero — the line under the title
it.each([['Beta', 'Kỹ thuật', 'Beta · Kỹ thuật'], ['Beta', undefined, 'Beta'], [undefined, 'Kỹ thuật', 'Kỹ thuật']])
  ('company %s and department %s read "%s"', …)
```

- [ ] **Step 2: Run and see them fail.** `npm run test:web -- jobs/detail`. Expected: FAIL.
- [ ] **Step 3: Implement.** The card follows the department card (`Surface variant="plain" className="p-5"`, `Avatar`), keeps line
  breaks with `whitespace-pre-line`, and uses `break-words` on every text. One helper in the file parses
  the website, returns `null` when `new URL` throws or the protocol is not `http:` or `https:`, and gives the link text (`host`). The hero's
  `Avatar` name becomes `organization?.name ?? department?.name ?? job.title`.
- [ ] **Step 4: Run the tests again**, then `npm run typecheck:web` and `npm run lint:web`. Expected: PASS, 0 errors.
- [ ] **Step 5: Commit.** `feat(web): show the company on a job posting`

---

### Task 7: Browser journey, full check and documents

**Files:**
- Modify: `apps/web/e2e/gd1-org-admin.e2e.ts`
- Modify: `docs/deliveries/ui-redesign.md` (remove the line "Hồ sơ công ty là dữ liệu mock…"), `docs/tasks/gd5/report/content_4_5.py`
  and `content_3.py` (add the seven columns to the `organizations` table; in `content_4_5.py` remove the two limitations that start with "Trang giới thiệu công ty còn là dữ liệu mẫu" and "Độ khó trong phỏng vấn thử chưa khớp")
- Modify: `docs/deliveries/company-profile.md` (append `# Thông tin công ty — as-built (<date>)`: what changed, test counts, what was
  not checked, and that the Word and PDF report must be rebuilt, which overwrites edits made by hand in Word)

- [ ] **Step 1: Add the journey** right before the test `A3/A8`, which moves the admin to another organization. No new sign-in.

```ts
test('org_admin sửa thông tin công ty và khách thấy trên tin tuyển dụng', async ({ browser, baseURL }) => {
  // const newName = `${fixture.orgA.name} mới`; guest = a new context without cookies, created first and closed in `finally`.
  // organizationPage: click the sidebar link 'Thông tin công ty'; type Email 'tuyendung@'; save →
  //   'Dữ liệu không hợp lệ: Email không hợp lệ' and the field still holds 'tuyendung@'.
  // Fill Tên công ty newName, Mã số thuế '0312345678', Lĩnh vực hoạt động 'Công nghệ thông tin', Giới thiệu
  //   'Phát triển phần mềm bán hàng.', Địa chỉ '1 Lê Lợi, Quận 1, TP.HCM', Số điện thoại '028 1234 5678', Email 'tuyendung@congty-a.vn',
  //   Website 'congty-a.vn'; save → 'Đã lưu thông tin công ty'; the sidebar shows newName without a reload.
  // Reload → Website is 'https://congty-a.vn'.
  // organizationContext: PATCH /organizations/me { name: 'x', organizationId: fixture.orgB.id } → 400.
  // guest: PATCH /organizations/me → 401. Use the guest context: the API also reads the session cookie, so the other contexts are signed in.
  // adminContext: PATCH /organizations/me → 403; PATCH /job-postings/<jobA.jobId> { status: 'active' } → 200.
  // guest opens /job-postings/<jobA.jobId> → heading newName, 'Phát triển phần mềm bán hàng.', link 'congty-a.vn'; the page content has
  //   neither '0312345678' nor '028 1234 5678' nor 'tuyendung@congty-a.vn'.
  // GET /organizations/<orgB.id> with adminHeaders → name fixture.orgB.name, taxCode null, website null.
});
```

- [ ] **Step 2: Run it on the isolated stack.** Take the machine-wide lock: `mkdir "$LOCALAPPDATA/ats-e2e.lock"`; if it fails, stop and report, and
  never remove someone else's lock. Then `docker compose -f docker-compose.test.yml up -d --build --wait` (the API container applies the
  migration; set `TEST_REDIS_PORT` if 56379 is busy) and `node apps/web/e2e/support/prepare-local.mjs`. Set the environment as the
  `web-e2e` job in `.github/workflows/ci.yml` does, including `WEB_E2E_ORGANIZATION_ID` from the generated fixture file. Run
  `npm run test:e2e:web -- gd1-org-admin`. Expected: every test of the file passes.
- [ ] **Step 3: Look at both pages** in a browser at 1440 px and 375 px wide, and the company page once with the cookie
  `talentai-ui=legacy`. Expected: no horizontal scroll, no overlapping text, no made-up data.
- [ ] **Step 4: Run everything.** `npx nx test api --runInBand --silent`, `npm run test:web`, `npx nx lint api`, `npm run lint:web`,
  `npm run typecheck:web`, then `NODE_ENV=production npx nx run-many --target=build`. Expected: all pass. Building the web rewrites
  `apps/web/next-env.d.ts`, and the E2E run rewrites two tracked fixtures; restore all three with `git checkout -- apps/web/next-env.d.ts
  docs/tasks/test-defect-fixes/results/local-fixture.json docs/tasks/gd1-week3/results/e2e-fixture.json`.
- [ ] **Step 5: Stop the stack and release the lock, even after a red run.** `docker compose -f docker-compose.test.yml stop`, then
  `rmdir "$LOCALAPPDATA/ats-e2e.lock"`. Do not use `down -v`.
- [ ] **Step 6: Commit twice.** `test(web): cover the company profile journey`, then `docs: record the company profile delivery`
