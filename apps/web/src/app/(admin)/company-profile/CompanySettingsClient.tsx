'use client';

import { unstable_rethrow } from 'next/navigation';
import { useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { COMPANY_INDUSTRIES, type IOrganizationProfile } from '@ats-platform/types';
import { Button, Field, Input, PageToolbar, Select, Surface, Textarea } from '@/components/ui';
import {
  updateMyOrganizationAction,
  type CompanyProfileInput,
  type CompanyProfileState,
} from '@/servers/organizations/organizations.action';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Surface as="section" className="space-y-4 p-5">
      <h2 className="text-title-sm font-medium text-ink">{title}</h2>
      {children}
    </Surface>
  );
}

const toInput = (organization: IOrganizationProfile): CompanyProfileInput => ({
  name: organization.name,
  taxCode: organization.taxCode ?? '',
  industry: organization.industry ?? '',
  description: organization.description ?? '',
  address: organization.address ?? '',
  phone: organization.phone ?? '',
  email: organization.email ?? '',
  website: organization.website ?? '',
});

export function CompanySettingsClient({ organization }: { organization: IOrganizationProfile }) {
  const [values, setValues] = useState(() => toInput(organization));
  const [result, setResult] = useState<CompanyProfileState | null>(null);
  const [pending, startTransition] = useTransition();

  const bind = (key: keyof CompanyProfileInput) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [key]: value }));
      setResult(null);
    },
  });

  // Not a form action: React 19 resets the fields after one, even when the save was refused.
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setResult(null);
    startTransition(async () => {
      try {
        const next = await updateMyOrganizationAction(values);
        if (next.organization) setValues(toInput(next.organization));
        setResult(next);
      } catch (err) {
        // The call never reached the API (offline, signed out). Left uncaught, the error page replaces the form.
        unstable_rethrow(err);
        setResult({ success: false, message: 'Không lưu được thông tin công ty. Thử lại.' });
      }
    });
  };

  return (
    <div className="mx-auto max-w-[720px] space-y-4 p-4 lg:p-6">
      <div className="space-y-1">
        <PageToolbar title="Thông tin công ty" />
        <p className="text-body-sm text-ink-2">
          Ứng viên xem được tên, lĩnh vực, giới thiệu, địa chỉ và website.
        </p>
      </div>

      {/* noValidate: every message comes from the action, none from the browser. */}
      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={pending} className="min-w-0 space-y-4">
          <Section title="Hồ sơ công ty">
            <Field label="Tên công ty" required>
              {(f) => <Input {...f} {...bind('name')} type="text" maxLength={200} autoComplete="organization" />}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mã số thuế">
                {(f) => <Input {...f} {...bind('taxCode')} type="text" autoComplete="off" />}
              </Field>
              <Field label="Lĩnh vực hoạt động">
                {(f) => (
                  <Select {...f} {...bind('industry')}>
                    <option value="">Chọn lĩnh vực</option>
                    {COMPANY_INDUSTRIES.map((industry) => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <Field label="Giới thiệu">
              {(f) => <Textarea {...f} {...bind('description')} rows={3} maxLength={2000} />}
            </Field>
          </Section>

          <Section title="Liên hệ">
            <Field label="Địa chỉ">
              {(f) => <Input {...f} {...bind('address')} type="text" maxLength={300} autoComplete="off" />}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Số điện thoại">
                {(f) => <Input {...f} {...bind('phone')} type="tel" autoComplete="off" />}
              </Field>
              <Field label="Email">
                {(f) => (
                  <Input {...f} {...bind('email')} type="email" maxLength={254} autoComplete="off" spellCheck={false} />
                )}
              </Field>
            </div>
            <Field label="Website">
              {/* Not type="url", which refuses congty.vn before the API can complete it. */}
              {(f) => (
                <Input
                  {...f}
                  {...bind('website')}
                  type="text"
                  inputMode="url"
                  maxLength={300}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              )}
            </Field>
          </Section>

          <footer className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            {result ? (
              <p
                role={result.success ? 'status' : 'alert'}
                className={`min-w-0 break-words text-body-sm ${result.success ? 'text-ink-2' : 'text-danger'}`}
              >
                {result.message}
              </p>
            ) : null}
            <Button type="submit" loading={pending}>
              {pending ? 'Đang lưu…' : 'Lưu thay đổi'}
            </Button>
          </footer>
        </fieldset>
      </form>
    </div>
  );
}
