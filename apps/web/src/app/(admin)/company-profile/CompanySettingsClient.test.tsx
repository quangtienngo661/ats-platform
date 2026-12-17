import type { IOrganizationProfile } from '@ats-platform/types';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyProfileState } from '@/servers/organizations/organizations.action';
import { CompanySettingsClient } from './CompanySettingsClient';

const { updateMyOrganizationAction } = vi.hoisted(() => ({ updateMyOrganizationAction: vi.fn() }));
vi.mock('@/servers/organizations/organizations.action', () => ({ updateMyOrganizationAction }));

const empty: IOrganizationProfile = {
  organizationId: 'org-1', name: 'Beta', slug: 'beta',
  taxCode: null, industry: null, description: null, address: null, phone: null, email: null, website: null,
};
const full: IOrganizationProfile = {
  ...empty,
  taxCode: '0312345678',
  industry: 'Giáo dục - Đào tạo',
  description: 'Dạy lập trình.',
  address: '1 Lê Lợi, Quận 1, TP.HCM',
  phone: '028 1234 5678',
  email: 'tuyendung@beta.vn',
  website: 'https://beta.vn',
};

const field = (name: string) => screen.getByRole('textbox', { name });
const save = () => screen.getByRole('button', { name: 'Lưu thay đổi' });

async function retype(user: ReturnType<typeof userEvent.setup>, name: string, value: string) {
  await user.clear(field(name));
  await user.type(field(name), value);
}

// Braces: Vitest runs a function returned from beforeEach after the test, and mockReset returns the mock.
beforeEach(() => {
  updateMyOrganizationAction.mockReset();
});

describe('CompanySettingsClient', () => {
  it('shows the saved values under their labels', () => {
    render(<CompanySettingsClient organization={full} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Thông tin công ty' })).toBeVisible();
    expect(screen.getByText('Ứng viên xem được tên, lĩnh vực, giới thiệu, địa chỉ và website.')).toBeVisible();
    expect(field('Tên công ty')).toHaveValue('Beta');
    expect(field('Mã số thuế')).toHaveValue('0312345678');
    expect(screen.getByRole('combobox', { name: 'Lĩnh vực hoạt động' })).toHaveValue('Giáo dục - Đào tạo');
    expect(field('Giới thiệu')).toHaveValue('Dạy lập trình.');
    expect(field('Địa chỉ')).toHaveValue('1 Lê Lợi, Quận 1, TP.HCM');
    expect(field('Số điện thoại')).toHaveValue('028 1234 5678');
    expect(field('Email')).toHaveValue('tuyendung@beta.vn');
    expect(field('Website')).toHaveValue('https://beta.vn');
  });

  it('shows empty fields for a company that has only a name', () => {
    render(<CompanySettingsClient organization={empty} />);

    expect(field('Tên công ty')).toHaveValue('Beta');
    for (const name of ['Mã số thuế', 'Giới thiệu', 'Địa chỉ', 'Số điện thoại', 'Email', 'Website']) {
      expect(field(name)).toHaveValue('');
    }
    expect(screen.getByRole('combobox', { name: 'Lĩnh vực hoạt động' })).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Chọn lĩnh vực', selected: true })).toBeInTheDocument();
  });

  it('no longer shows made-up figures or a logo upload', () => {
    render(<CompanySettingsClient organization={empty} />);

    expect(screen.queryByText('Nhân viên')).not.toBeInTheDocument();
    expect(screen.queryByText('524')).not.toBeInTheDocument();
    expect(screen.queryByText('Tải ảnh lên')).not.toBeInTheDocument();
  });

  it('saves the edited values and shows what the API stored', async () => {
    updateMyOrganizationAction.mockResolvedValue({
      success: true,
      message: 'Đã lưu thông tin công ty',
      organization: { ...empty, website: 'https://congty.vn' },
    } satisfies CompanyProfileState);
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={empty} />);

    await user.type(field('Website'), 'congty.vn');
    await user.click(save());

    expect(await screen.findByRole('status')).toHaveTextContent('Đã lưu thông tin công ty');
    expect(updateMyOrganizationAction).toHaveBeenCalledWith({
      name: 'Beta', taxCode: '', industry: '', description: '', address: '', phone: '', email: '', website: 'congty.vn',
    });
    expect(field('Website')).toHaveValue('https://congty.vn');
  });

  it('keeps what the user typed when the save is refused', async () => {
    updateMyOrganizationAction.mockResolvedValue({
      success: false,
      message: 'Dữ liệu không hợp lệ: Email không hợp lệ',
    } satisfies CompanyProfileState);
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={full} />);

    await retype(user, 'Tên công ty', 'Beta mới');
    await retype(user, 'Email', 'tuyendung@');
    await user.click(save());

    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu không hợp lệ: Email không hợp lệ');
    expect(field('Tên công ty')).toHaveValue('Beta mới');
    expect(field('Email')).toHaveValue('tuyendung@');
  });

  // Offline or signed out: the call itself rejects, and the error boundary would replace the form.
  it('keeps what the user typed when the save never reaches the API', async () => {
    updateMyOrganizationAction.mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={full} />);

    await retype(user, 'Tên công ty', 'Beta mới');
    await retype(user, 'Giới thiệu', 'Đang viết dở');
    await user.click(save());

    expect(await screen.findByRole('alert')).toHaveTextContent('Không lưu được thông tin công ty. Thử lại.');
    expect(field('Tên công ty')).toHaveValue('Beta mới');
    expect(field('Giới thiệu')).toHaveValue('Đang viết dở');
    expect(save()).toBeEnabled();
  });

  it('clears the previous message when the user edits again', async () => {
    updateMyOrganizationAction.mockResolvedValue({ success: false, message: 'Nhập tên công ty' });
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={empty} />);
    await user.click(save());
    expect(await screen.findByRole('alert')).toBeVisible();

    await user.type(field('Địa chỉ'), '1');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('locks the fields and the button while saving', async () => {
    let finish: (state: CompanyProfileState) => void = () => undefined;
    updateMyOrganizationAction.mockReturnValue(new Promise<CompanyProfileState>((resolve) => { finish = resolve; }));
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={empty} />);

    await user.click(save());

    expect(await screen.findByRole('button', { name: 'Đang lưu…' })).toBeDisabled();
    expect(field('Tên công ty')).toBeDisabled();

    await act(async () => finish({ success: true, message: 'Đã lưu thông tin công ty', organization: empty }));
    await waitFor(() => expect(save()).toBeEnabled());
    expect(field('Tên công ty')).toBeEnabled();
  });

  // The browser's own bubble would hide the API's text.
  it('sends a malformed email on to the API', async () => {
    updateMyOrganizationAction.mockResolvedValue({ success: false, message: 'Email không hợp lệ' });
    const user = userEvent.setup();
    render(<CompanySettingsClient organization={empty} />);

    await user.type(field('Email'), 'tuyendung@');
    await user.click(save());

    await screen.findByRole('alert');
    expect(updateMyOrganizationAction).toHaveBeenCalledWith(expect.objectContaining({ email: 'tuyendung@' }));
  });
});
