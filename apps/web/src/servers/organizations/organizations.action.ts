"use server";

import { actionErrorMessage, rethrowReadError, isMissingResource } from '@/lib/action-error';

import { revalidatePath } from 'next/cache';
import http from "@/lib/http";
import { IOrganizationOption, IOrganizationProfile, UserRole } from "@ats-platform/types";
import { getMeAction } from "@/servers/users/users.action";

export type CompanyProfileInput = Record<
    'name' | 'taxCode' | 'industry' | 'description' | 'address' | 'phone' | 'email' | 'website',
    string
>;
export type CompanyProfileState = { success: boolean; message: string; organization?: IOrganizationProfile };

/**
 * The organizations to offer in a create form — and ONLY to a platform admin.
 *
 * A platform admin belongs to no organization, so the API requires it to name one
 * when creating a department or an AI config (module spec criterion 7). Everyone
 * else gets an empty list: their own organization is applied by the API, and
 * `GET /organizations` is closed to them anyway.
 */
export async function getOrganizationOptionsForCurrentUser(): Promise<IOrganizationOption[]> {
    const me = await getMeAction();
    if (me?.role !== UserRole.admin) return [];

    try {
        const response = await http.get(`/organizations`);
        return (response.data as IOrganizationOption[]).map(({ organizationId, name, slug }) => ({
            organizationId,
            name,
            slug,
        }));
    } catch (error) {
        rethrowReadError(error, 'Không thể tải dữ liệu. Vui lòng thử lại.');
    }
}

/** DB-resolved scope for staff; platform admins have no organization. */
export async function getCurrentOrganizationAction(): Promise<IOrganizationProfile | null> {
    try {
        const response = await http.get('/organizations/me');
        return response.data as IOrganizationProfile;
    } catch (error) {
        if (isMissingResource(error)) return null;
        rethrowReadError(error, 'Không thể tải dữ liệu. Vui lòng thử lại.');
    }
}

/** Saves the caller's own company; a blank field is cleared by the API. */
export async function updateMyOrganizationAction(input: CompanyProfileInput): Promise<CompanyProfileState> {
    if (!input.name.trim()) {
        return { success: false, message: 'Nhập tên công ty' };
    }

    try {
        const response = await http.patch('/organizations/me', input);
        // The sidebar of every staff page shows the company's name.
        revalidatePath('/', 'layout');
        return {
            success: true,
            message: 'Đã lưu thông tin công ty',
            organization: response.data as IOrganizationProfile,
        };
    } catch (error: unknown) {
        return {
            success: false,
            message: actionErrorMessage(error, 'Không lưu được thông tin công ty. Thử lại.'),
        };
    }
}
