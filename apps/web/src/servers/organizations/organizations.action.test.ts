// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { updateMyOrganizationAction, type CompanyProfileInput } from './organizations.action';

const mocks = vi.hoisted(() => ({ patch: vi.fn(), revalidatePath: vi.fn() }));
vi.mock('@/lib/http', () => ({ default: { patch: mocks.patch } }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));

const input: CompanyProfileInput = {
  name: 'Beta', taxCode: '', industry: 'Khác', description: '', address: '', phone: '', email: '', website: 'beta.vn',
};

beforeEach(() => vi.clearAllMocks());

describe('updateMyOrganizationAction', () => {
  it('sends the form to the caller’s own organization and refreshes every layout', async () => {
    const stored = { organizationId: 'org-1', name: 'Beta', website: 'https://beta.vn' };
    mocks.patch.mockResolvedValue({ data: stored });

    await expect(updateMyOrganizationAction(input)).resolves.toEqual({
      success: true,
      message: 'Đã lưu thông tin công ty',
      organization: stored,
    });
    expect(mocks.patch).toHaveBeenCalledWith('/organizations/me', input);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('asks for a name without calling the API', async () => {
    await expect(updateMyOrganizationAction({ ...input, name: '   ' })).resolves.toEqual({
      success: false,
      message: 'Nhập tên công ty',
    });
    expect(mocks.patch).not.toHaveBeenCalled();
  });

  it('returns the reason the API gives', async () => {
    const message = 'Dữ liệu không hợp lệ: Email không hợp lệ';
    mocks.patch.mockRejectedValue({ response: { status: 400, data: { message } } });

    await expect(updateMyOrganizationAction(input)).resolves.toEqual({ success: false, message });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('falls back to a general message', async () => {
    mocks.patch.mockRejectedValue(new Error('socket hang up'));

    await expect(updateMyOrganizationAction(input)).resolves.toEqual({
      success: false,
      message: 'Không lưu được thông tin công ty. Thử lại.',
    });
  });
});
