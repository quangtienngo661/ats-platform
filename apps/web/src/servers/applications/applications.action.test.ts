// @vitest-environment node
// C9: the web reads application history in the shape the API sends. The old
// `historyId`/`status` type matched nothing the API returns; typecheck guards the rest.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScreeningSkipReason, type IBulkScreeningResult } from '@ats-platform/types';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import type { IApplicationHistoryItem } from '@/types/interfaces/application.interface';
import {
  bulkScreenApplicationsAction,
  compareApplicationsAction,
  exportCandidatesCsvAction,
  getAllApplicationsByJobAction,
  getApplicationByIdAction,
  getApplicationsByJobAction,
  getKanbanBoardAction,
  getApplicationHistoryAction,
  getMyApplicationsAction,
} from './applications.action';

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/lib/http', () => ({ default: { get: mocks.get, post: mocks.post, patch: vi.fn() } }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({
  unstable_rethrow: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

const apiHistory: IApplicationHistoryItem[] = [
  { id: 'h1', fromStatus: null, toStatus: 'applied', changedAt: '2026-10-01T02:12:00.000Z' },
  { id: 'h2', fromStatus: 'applied', toStatus: 'rejected', changedAt: '2026-10-04T03:30:00.000Z', rejectionReason: 'Thiếu NestJS' },
];

describe('application history actions (C9)', () => {
  it('reads the history of one application in the API shape', async () => {
    mocks.get.mockResolvedValueOnce({ data: apiHistory });

    const history = await getApplicationHistoryAction('app-1');

    expect(mocks.get).toHaveBeenCalledWith('/applications/app-1/history');
    expect(history.map((item) => [item.fromStatus, item.toStatus, item.rejectionReason])).toEqual([
      [null, 'applied', undefined],
      ['applied', 'rejected', 'Thiếu NestJS'],
    ]);
  });

  it('keeps the history inside the application it reads', async () => {
    mocks.get.mockResolvedValueOnce({
      data: { applicationId: 'app-1', status: 'rejected', appliedAt: '2026-10-01T02:12:00.000Z', history: apiHistory },
    });

    const application = await getApplicationByIdAction('app-1');

    expect(mocks.get).toHaveBeenCalledWith('/applications/app-1');
    expect(application.history?.map((item) => item.id)).toEqual(['h1', 'h2']);
  });
});

describe('job-scoped reads of a job the caller cannot see', () => {
  // A route error boundary would say "check your network"; a job outside the caller's scope is a 404 page.
  const apiError = (status: number) => Object.assign(new Error(`HTTP ${status}`), { response: { status } });
  const reads = [
    ['Kanban board', () => getKanbanBoardAction('job-x')],
    ['applications of the job', () => getApplicationsByJobAction('job-x')],
  ] as const;

  beforeEach(() => mocks.get.mockReset());

  it.each(reads.flatMap(([name, read]) => [403, 404].map((status) => [name, status, read] as const)))(
    '%s answered %i shows the not-found page',
    async (_name, status, read) => {
      mocks.get.mockRejectedValueOnce(apiError(status));
      await expect(read()).rejects.toThrow('NEXT_NOT_FOUND');
    },
  );

  it('a server error still reaches the error boundary with its message', async () => {
    mocks.get.mockRejectedValueOnce(apiError(500));
    await expect(getKanbanBoardAction('job-x')).rejects.toThrow('Không thể tải dữ liệu. Vui lòng thử lại.');
  });
});

describe('getMyApplicationsAction AI score', () => {
  beforeEach(() => mocks.get.mockReset());

  it('leaves the score empty until a screening has one, and keeps a real 0', async () => {
    mocks.get.mockResolvedValueOnce({
      data: [
        { applicationId: 'unscreened', status: 'applied' },
        { applicationId: 'pending', status: 'screening', screening: {} },
        { applicationId: 'zero', status: 'screening', screening: { overallScore: 0 } },
        { applicationId: 'scored', status: 'interview', screening: { overallScore: 78 } },
      ],
    });

    const cards = await getMyApplicationsAction();

    expect(cards.map((card) => [card.applicationId, card.aiScore])).toEqual([
      ['unscreened', undefined],
      ['pending', undefined],
      ['zero', 0],
      ['scored', 78],
    ]);
  });
});

describe('getAllApplicationsByJobAction', () => {
  // The API pages by 50 by default; the candidate list and Kanban filter and count in the browser,
  // so they need every application of the job, not the first page.
  const page = (ids: string[], pageNo: number, total: number) => ({
    data: {
      items: ids.map((applicationId) => ({ applicationId })),
      pagination: { page: pageNo, limit: 100, total, totalPages: Math.ceil(total / 100) },
    },
  });
  const ids = (from: number, count: number) => Array.from({ length: count }, (_, i) => `app-${from + i}`);

  beforeEach(() => mocks.get.mockReset());

  it('reads one page when the job has no application', async () => {
    mocks.get.mockResolvedValueOnce(page([], 1, 0));

    expect(await getAllApplicationsByJobAction('job-1', { includeCancelled: false })).toEqual([]);
    expect(mocks.get.mock.calls).toEqual([
      ['/applications/job/job-1', { params: { includeCancelled: false, page: 1, limit: 100 } }],
    ]);
  });

  it('reads exactly one page when everything fits in it (100 applications)', async () => {
    mocks.get.mockResolvedValueOnce(page(ids(1, 100), 1, 100));

    const items = await getAllApplicationsByJobAction('job-1', { includeCancelled: true });

    expect(items).toHaveLength(100);
    expect(mocks.get).toHaveBeenCalledExactlyOnceWith('/applications/job/job-1', {
      params: { includeCancelled: true, page: 1, limit: 100 },
    });
  });

  it('reads every page of 250 applications and keeps the API order', async () => {
    mocks.get
      .mockResolvedValueOnce(page(ids(1, 100), 1, 250))
      .mockResolvedValueOnce(page(ids(101, 100), 2, 250))
      .mockResolvedValueOnce(page(ids(201, 50), 3, 250));

    const items = await getAllApplicationsByJobAction('job-1', { includeCancelled: false });

    expect(items.map((item) => item.applicationId)).toEqual(ids(1, 250));
    expect(mocks.get.mock.calls.map(([, options]) => options.params.page)).toEqual([1, 2, 3]);
  });
});

describe('bulk screening and CSV export actions', () => {
  const jobId = '12345678-1234-4abc-8def-1234567890ab';
  const screeningResult: IBulkScreeningResult = {
    queued: [
      { applicationId: 'app-1', movedToScreening: true },
      { applicationId: 'app-2', movedToScreening: false },
    ],
    skipped: [
      { applicationId: 'app-3', reason: ScreeningSkipReason.ALREADY_SCREENED, movedToScreening: false },
    ],
    remaining: 3,
  };

  beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
    vi.mocked(revalidatePath).mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('bulkScreenApplicationsAction posts the ids, the flag and the config', async () => {
    const applicationIds = ['app-1', 'app-2', 'app-3'];
    mocks.post.mockResolvedValueOnce({ data: screeningResult });

    const result = await bulkScreenApplicationsAction(jobId, {
      applicationIds,
      moveAppliedToScreening: true,
      configId: 'config-1',
    });

    expect(mocks.post.mock.calls).toStrictEqual([
      [`/applications/job/${jobId}/bulk-screening`, {
        applicationIds,
        moveAppliedToScreening: true,
        configId: 'config-1',
      }],
    ]);
    expect(revalidatePath).toHaveBeenCalledWith(`/jobs/${jobId}/candidates`);
    expect(result).toEqual({
      success: true,
      message: 'Đã đưa 2 đơn vào hàng đợi',
      data: screeningResult,
    });
  });

  it('sends no applicationIds in auto mode', async () => {
    mocks.post.mockResolvedValueOnce({ data: screeningResult });

    await bulkScreenApplicationsAction(jobId, { moveAppliedToScreening: false });

    expect(mocks.post.mock.calls).toStrictEqual([
      [`/applications/job/${jobId}/bulk-screening`, { moveAppliedToScreening: false }],
    ]);
  });

  it('explains a 429 in Vietnamese', async () => {
    mocks.post.mockRejectedValueOnce({
      response: { status: 429, data: { message: 'ThrottlerException: Too Many Requests' } },
    });

    const result = await bulkScreenApplicationsAction(jobId, { moveAppliedToScreening: false });

    expect(result).toEqual({
      success: false,
      message: 'Bạn vừa gửi quá nhiều yêu cầu chấm hàng loạt. Vui lòng thử lại sau một phút.',
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('exportCandidatesCsvAction reads the CSV as text and names the file', async () => {
    vi.stubEnv('TZ', 'UTC');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-13T20:00:00.000Z'));
    const csv = '"Tên ứng viên","Trạng thái"\r\n"Nguyễn An","Sàng lọc"\r\n';
    mocks.get.mockResolvedValueOnce(csv);

    const result = await exportCandidatesCsvAction(jobId);

    expect(mocks.get).toHaveBeenCalledWith(`/applications/job/${jobId}/export`, { responseType: 'text' });
    expect(result).toEqual({
      success: true,
      csv,
      filename: `ung-vien-${jobId.slice(0, 8)}-20261014.csv`,
    });
    if (!result.success) throw new Error(result.message);
    expect(result.filename).toMatch(/^ung-vien-[0-9a-f-]{8}-\d{8}\.csv$/);
    expect(result.filename.startsWith(`ung-vien-${jobId.slice(0, 8)}-`)).toBe(true);
  });

  it('shows the API message of a 400 whose body arrived as text', async () => {
    mocks.get.mockRejectedValueOnce({
      response: {
        status: 400,
        data: JSON.stringify({
          success: false,
          status: 400,
          message: 'Tin có quá nhiều đơn để xuất CSV (tối đa 5000)',
        }),
      },
    });

    const result = await exportCandidatesCsvAction(jobId);

    expect(result).toEqual({
      success: false,
      message: 'Tin có quá nhiều đơn để xuất CSV (tối đa 5000)',
    });
  });
});

describe('compareApplicationsAction', () => {
  it('compareApplicationsAction joins the ids with commas', async () => {
    const items = ['a', 'b', 'c'].map((applicationId) => ({
      applicationId,
      candidateName: `Ứng viên ${applicationId}`,
      status: 'interview',
      appliedAt: '2026-10-01T02:12:00.000Z',
      screening: null,
      scorecards: {
        count: 0,
        average: { technicalSkills: null, problemSolving: null, communication: null, cultureFit: null },
        recommendations: [],
      },
      noteCount: 0,
    }));
    mocks.get.mockResolvedValueOnce({ data: items });

    await expect(compareApplicationsAction('job-1', ['a', 'b', 'c'])).resolves.toEqual(items);
    expect(mocks.get).toHaveBeenCalledExactlyOnceWith('/applications/job/job-1/compare', {
      params: { applicationIds: 'a,b,c' },
    });
  });

  it('compareApplicationsAction rethrows with the standard message', async () => {
    const error = new Error('offline');
    mocks.get.mockRejectedValueOnce(error);
    const result = compareApplicationsAction('job-1', ['a', 'b']);

    await expect(result).rejects.toThrow('Không thể tải dữ liệu. Vui lòng thử lại.');
    await expect(result).rejects.toMatchObject({ cause: error });
    expect(unstable_rethrow).toHaveBeenCalledWith(error);
  });
});
