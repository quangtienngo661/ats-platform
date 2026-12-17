import { notFound } from 'next/navigation';
import { getCurrentOrganizationAction } from '@/servers/organizations/organizations.action';
import { CompanySettingsClient } from './CompanySettingsClient';

/** The same form in both interfaces: the legacy one never had a working company page. */
export default async function CompanySettingsPage() {
  const organization = await getCurrentOrganizationAction();
  if (!organization) notFound();

  return <CompanySettingsClient organization={organization} />;
}
