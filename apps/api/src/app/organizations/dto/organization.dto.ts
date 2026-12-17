import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { COMPANY_INDUSTRIES } from '@ats-platform/types';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateBy,
  ValidateIf,
  ValidationOptions,
} from 'class-validator';
import { USER_MESSAGE } from '../../../common/validation/validation-messages';

export class CreateOrganizationDto {
  @ApiProperty({
    example: 'Công ty Cổ phần Công nghệ Beta',
    description: 'Tên tổ chức (doanh nghiệp)',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({
    example: 'beta-tech',
    description: 'Định danh ngắn, duy nhất: chữ thường, số và dấu gạch ngang',
  })
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: beta-tech)',
  })
  @MaxLength(60)
  slug!: string;
}

/** A validation text written for the person filling in the form. */
const tell = (message: string) => ({ message, context: USER_MESSAGE });

const trimmed = (value: unknown) =>
  typeof value === 'string' ? value.trim() : value;

/** Trims; a blank value clears the field. */
const trimmedOrNull = (value: unknown) => {
  const text = trimmed(value);
  return text === '' ? null : text;
};

const TrimToNull = () => Transform(({ value }) => trimmedOrNull(value));

/** `congty.vn` is what people type; the stored value is a full address. */
const withScheme = (value: unknown) =>
  typeof value === 'string' && !value.includes('://')
    ? `https://${value}`
    : value;

/** IsUrl accepts some hosts (one with a pasted zero-width joiner) that `new URL` refuses to read. */
const IsReadableUrl = (options: ValidationOptions) =>
  ValidateBy(
    {
      name: 'isReadableUrl',
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && URL.canParse(value),
      },
    },
    options,
  );

/** Every field is optional: one that is not sent keeps its value, a blank one is cleared. */
export class UpdateMyOrganizationDto {
  @ApiPropertyOptional({
    example: 'Công ty Cổ phần Công nghệ Beta',
    description: 'Tên công ty, không được để trống',
  })
  @Transform(({ value }) => trimmed(value))
  // Not IsOptional, which would also let an explicit null through.
  @ValidateIf((dto: UpdateMyOrganizationDto) => dto.name !== undefined)
  @MaxLength(200, tell('Tên công ty tối đa 200 ký tự'))
  @IsNotEmpty(tell('Nhập tên công ty'))
  name?: string;

  @ApiPropertyOptional({
    example: '0312345678',
    description: 'Mã số thuế: 10 chữ số, hoặc 10 chữ số kèm -3 số',
  })
  @TrimToNull()
  @IsOptional()
  @Matches(
    /^\d{10}(-\d{3})?$/,
    tell('Mã số thuế gồm 10 chữ số, hoặc 10 chữ số kèm -3 số của chi nhánh'),
  )
  taxCode?: string | null;

  @ApiPropertyOptional({
    enum: COMPANY_INDUSTRIES,
    description: 'Lĩnh vực hoạt động',
  })
  @TrimToNull()
  @IsOptional()
  @IsIn(COMPANY_INDUSTRIES, tell('Lĩnh vực hoạt động không có trong danh sách'))
  industry?: string | null;

  @ApiPropertyOptional({ description: 'Giới thiệu công ty, văn bản thuần' })
  @TrimToNull()
  @IsOptional()
  @MaxLength(2000, tell('Giới thiệu tối đa 2000 ký tự'))
  description?: string | null;

  @ApiPropertyOptional({ example: '1 Lê Lợi, Quận 1, TP.HCM' })
  @TrimToNull()
  @IsOptional()
  @MaxLength(300, tell('Địa chỉ tối đa 300 ký tự'))
  address?: string | null;

  @ApiPropertyOptional({ example: '028 1234 5678' })
  @TrimToNull()
  @IsOptional()
  @Matches(/^[0-9+() .-]{8,20}$/, tell('Số điện thoại không hợp lệ'))
  phone?: string | null;

  @ApiPropertyOptional({ example: 'tuyendung@congty.vn' })
  @TrimToNull()
  @IsOptional()
  @IsEmail({}, tell('Email không hợp lệ'))
  @MaxLength(254, tell('Email không hợp lệ'))
  email?: string | null;

  @ApiPropertyOptional({
    example: 'https://congty.vn',
    description: 'Địa chỉ http hoặc https; thiếu scheme thì thêm https://',
  })
  @Transform(({ value }) => withScheme(trimmedOrNull(value)))
  @IsOptional()
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      disallow_auth: true,
    },
    tell('Website không hợp lệ'),
  )
  @IsReadableUrl(tell('Website không hợp lệ'))
  @MaxLength(300, tell('Website không hợp lệ'))
  website?: string | null;
}
