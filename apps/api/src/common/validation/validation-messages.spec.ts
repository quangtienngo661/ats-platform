import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { USER_MESSAGE, validationPipeOptions } from './validation-messages';

class OptedInDto {
  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ', context: USER_MESSAGE })
  email?: string;

  @MaxLength(5, { message: 'Tên tối đa 5 ký tự', context: USER_MESSAGE })
  @IsNotEmpty({ message: 'Nhập tên', context: USER_MESSAGE })
  name!: string;
}

class ItemDto {
  @IsNotEmpty()
  name!: string;
}

class PlainDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsEmail({}, { message: 'must be an email' })
  backupEmail?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items?: ItemDto[];
}

async function refusalOf(
  metatype: typeof OptedInDto | typeof PlainDto,
  body: object,
): Promise<string> {
  const error = await new ValidationPipe(validationPipeOptions)
    .transform(body, { type: 'body', metatype })
    .then(
      () => {
        throw new Error('expected the body to be refused');
      },
      (reason: unknown) => reason,
    );
  expect(error).toBeInstanceOf(BadRequestException);
  return (error as BadRequestException).message;
}

describe('validationPipeOptions', () => {
  it('uses the text of a decorator that opts in', async () => {
    await expect(
      refusalOf(OptedInDto, { name: 'Beta', email: 'x' }),
    ).resolves.toBe('Dữ liệu không hợp lệ: Email không hợp lệ');
  });

  it('reports one text per field when several opted-in checks fail', async () => {
    await expect(refusalOf(OptedInDto, { name: null })).resolves.toBe(
      'Dữ liệu không hợp lệ: Nhập tên',
    );
  });

  it('keeps the generic text for every other decorator', async () => {
    await expect(refusalOf(PlainDto, { email: 'x' })).resolves.toBe(
      'Dữ liệu không hợp lệ: email phải là email hợp lệ',
    );
  });

  it('ignores a message that did not opt in', async () => {
    await expect(refusalOf(PlainDto, { backupEmail: 'x' })).resolves.toBe(
      'Dữ liệu không hợp lệ: backupEmail phải là email hợp lệ',
    );
  });

  it('keeps the path of a nested field', async () => {
    await expect(refusalOf(PlainDto, { items: [{ name: '' }] })).resolves.toBe(
      'Dữ liệu không hợp lệ: items.0.name không được để trống',
    );
  });

  it('refuses an unknown key', async () => {
    await expect(refusalOf(PlainDto, { role: 'admin' })).resolves.toBe(
      'Dữ liệu không hợp lệ: role không được phép gửi lên',
    );
  });
});
