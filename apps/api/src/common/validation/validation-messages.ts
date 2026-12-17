import { BadRequestException, ValidationPipeOptions } from '@nestjs/common';
import { ValidationError } from 'class-validator';

/** Put on a decorator (`context: USER_MESSAGE`) whose `message` is written for the person filling in the form. */
export const USER_MESSAGE = { userMessage: true } as const;

const VALIDATION_MESSAGES: Record<string, string> = {
  whitelistValidation: 'không được phép gửi lên',
  isEmail: 'phải là email hợp lệ',
  isStrongPassword:
    'phải có ít nhất 8 ký tự, gồm chữ thường, chữ hoa, số và ký tự đặc biệt',
  isString: 'phải là chuỗi',
  isArray: 'phải là mảng',
  arrayMinSize: 'chưa đủ số phần tử tối thiểu',
  arrayMaxSize: 'vượt quá số phần tử tối đa cho phép',
  arrayUnique: 'không được chứa phần tử trùng nhau',
  isNotEmpty: 'không được để trống',
  minLength: 'không đủ độ dài tối thiểu',
  maxLength: 'vượt quá độ dài tối đa cho phép',
  isEnum: 'không thuộc giá trị hợp lệ',
  isUUID: 'phải là UUID hợp lệ',
  isBoolean: 'phải là true hoặc false',
  isNumber: 'phải là số',
  min: 'nhỏ hơn giá trị tối thiểu cho phép',
  max: 'lớn hơn giá trị tối đa cho phép',
  isInt: 'phải là số nguyên',
  isObject: 'phải là object hợp lệ',
  isIn: 'không thuộc danh sách giá trị hợp lệ',
  isJSON: 'phải là JSON hợp lệ',
  isDateString: 'phải là ngày giờ hợp lệ',
};

/** The first failed check whose text was written for the user, if any. */
function userMessageOf(error: ValidationError): string | undefined {
  const name = Object.keys(error.constraints ?? {}).find(
    (constraint) => error.contexts?.[constraint]?.userMessage,
  );
  return name && error.constraints?.[name];
}

function collectValidationMessages(
  errors: ValidationError[],
  parentPath = '',
): string[] {
  return errors.flatMap((error) => {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const userMessage = userMessageOf(error);
    const constraints = userMessage
      ? [userMessage]
      : Object.keys(error.constraints ?? {}).map((constraintName) => {
          const translated =
            VALIDATION_MESSAGES[constraintName] ?? 'không hợp lệ';
          return `${path} ${translated}`;
        });

    return [
      ...constraints,
      ...collectValidationMessages(error.children ?? [], path),
    ];
  });
}

export const validationPipeOptions: ValidationPipeOptions = {
  whitelist: true,
  forbidNonWhitelisted: true,
  exceptionFactory: (errors) => {
    const messages = collectValidationMessages(errors);
    return new BadRequestException(
      messages.length
        ? `Dữ liệu không hợp lệ: ${messages.join('; ')}`
        : 'Dữ liệu gửi lên không hợp lệ',
    );
  },
};
