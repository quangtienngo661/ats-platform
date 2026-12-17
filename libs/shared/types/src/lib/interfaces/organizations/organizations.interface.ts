/**
 * An organization (tenant) as offered in a picker. Only a platform admin ever sees
 * the list: it belongs to no organization, so it must say which one a new
 * department or AI config is for (module spec criterion 7).
 */
export interface IOrganizationOption {
  organizationId: string;
  name: string;
  slug: string;
}

/** What an organization admin may pick as the company's field of work. */
export const COMPANY_INDUSTRIES = [
  'Công nghệ thông tin',
  'Tài chính - Ngân hàng',
  'Y tế - Chăm sóc sức khỏe',
  'Giáo dục - Đào tạo',
  'Sản xuất - Chế tạo',
  'Thương mại điện tử',
  'Khác',
] as const;

/** A company as its own staff sees it. */
export interface IOrganizationProfile extends IOrganizationOption {
  taxCode: string | null;
  industry: string | null;
  description: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
}

/** The part of a company anyone reading a job posting may see. */
export type IPublicOrganization = Pick<
  IOrganizationProfile,
  'name' | 'industry' | 'description' | 'address' | 'website'
>;
