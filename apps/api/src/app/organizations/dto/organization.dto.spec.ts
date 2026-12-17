import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { validationPipeOptions } from '../../../common/validation/validation-messages';
import { UpdateMyOrganizationDto } from './organization.dto';

const TAX_CODE_MESSAGE =
  'Mã số thuế gồm 10 chữ số, hoặc 10 chữ số kèm -3 số của chi nhánh';

/** Sends the payload through the pipe every request goes through. */
const send = (payload: object): Promise<UpdateMyOrganizationDto> =>
  new ValidationPipe(validationPipeOptions).transform(payload, {
    type: 'body',
    metatype: UpdateMyOrganizationDto,
  });

async function expectRefusal(payload: object, text: string) {
  const error = await send(payload).then(
    (value) => {
      throw new Error(`accepted: ${JSON.stringify(value)}`);
    },
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(BadRequestException);
  expect((error as BadRequestException).message).toBe(
    `Dữ liệu không hợp lệ: ${text}`,
  );
}

describe('UpdateMyOrganizationDto', () => {
  it('accepts an empty body', async () => {
    await expect(send({})).resolves.toEqual({});
  });

  it('accepts a full profile', async () => {
    const profile = {
      name: 'Beta',
      taxCode: '0312345678',
      industry: 'Công nghệ thông tin',
      description: 'Dòng một\nDòng hai',
      address: '1 Lê Lợi, Quận 1, TP.HCM',
      phone: '028 1234 5678',
      email: 'tuyendung@beta.vn',
      website: 'https://beta.vn',
    };

    await expect(send(profile)).resolves.toEqual(profile);
  });

  it('trims text', async () => {
    await expect(send({ name: '  Beta  ' })).resolves.toEqual({ name: 'Beta' });
  });

  it.each([
    'taxCode',
    'industry',
    'description',
    'address',
    'phone',
    'email',
    'website',
  ])('turns a blank %s into null', async (field) => {
    await expect(send({ [field]: '   ' })).resolves.toEqual({ [field]: null });
  });

  it.each([
    ['', 'Nhập tên công ty'],
    ['   ', 'Nhập tên công ty'],
    [null, 'Nhập tên công ty'],
    ['a'.repeat(201), 'Tên công ty tối đa 200 ký tự'],
  ])('refuses the name %j', async (name, text) => {
    await expectRefusal({ name }, text);
  });

  it('accepts a name of exactly 200 characters', async () => {
    const name = 'a'.repeat(200);
    await expect(send({ name })).resolves.toEqual({ name });
  });

  it.each(['0312345678', '0312345678-001'])(
    'accepts tax code %s',
    async (taxCode) => {
      await expect(send({ taxCode })).resolves.toEqual({ taxCode });
    },
  );

  it.each(['031234567', '03123456789', '0312345678-01', '031234567a'])(
    'refuses tax code %s',
    async (taxCode) => {
      await expectRefusal({ taxCode }, TAX_CODE_MESSAGE);
    },
  );

  it('refuses an industry outside the list', async () => {
    await expectRefusal(
      { industry: 'Nông nghiệp' },
      'Lĩnh vực hoạt động không có trong danh sách',
    );
  });

  it.each([
    ['description', 2000, 'Giới thiệu tối đa 2000 ký tự'],
    ['address', 300, 'Địa chỉ tối đa 300 ký tự'],
  ])('limits %s to %i characters', async (field, limit, text) => {
    const longest = 'a'.repeat(limit);
    await expect(send({ [field]: longest })).resolves.toEqual({
      [field]: longest,
    });
    await expectRefusal({ [field]: `${longest}a` }, text);
  });

  it.each(['028 1234 5678', '+84 (28) 1234-5678'])(
    'accepts phone %s',
    async (phone) => {
      await expect(send({ phone })).resolves.toEqual({ phone });
    },
  );

  it.each(['1234567', 'gọi lễ tân'])('refuses phone %s', async (phone) => {
    await expectRefusal({ phone }, 'Số điện thoại không hợp lệ');
  });

  it('refuses a malformed email', async () => {
    await expectRefusal({ email: 'tuyendung@' }, 'Email không hợp lệ');
  });

  it('adds https:// to a bare domain', async () => {
    await expect(send({ website: 'congty.vn/tuyen-dung' })).resolves.toEqual({
      website: 'https://congty.vn/tuyen-dung',
    });
  });

  it('keeps an http address', async () => {
    await expect(send({ website: 'http://congty.vn' })).resolves.toEqual({
      website: 'http://congty.vn',
    });
  });

  // The stored value becomes a link on a public page.
  it.each([
    'javascript:alert(1)',
    'javascript://congty.vn/%0aalert(1)',
    'data:text/html,x',
    'ftp://congty.vn',
    'https://google.com@evil.vn',
    // A zero-width joiner, easy to paste in by accident: IsUrl accepts it, no URL parser does.
    'https://\u200dabc.vn',
    'không phải link',
    `https://congty.vn/${'a'.repeat(300)}`,
  ])('refuses website %s', async (website) => {
    await expectRefusal({ website }, 'Website không hợp lệ');
  });

  it('refuses an organizationId', async () => {
    await expectRefusal(
      { organizationId: 'org-2' },
      'organizationId không được phép gửi lên',
    );
  });

  it('lists one text per refused field', async () => {
    const error: BadRequestException = await send({ email: 'x', phone: '1' }).then(
      () => {
        throw new Error('accepted');
      },
      (reason) => reason,
    );
    const texts = error.message
      .replace('Dữ liệu không hợp lệ: ', '')
      .split('; ')
      .sort();
    expect(texts).toEqual(['Email không hợp lệ', 'Số điện thoại không hợp lệ']);
  });
});
