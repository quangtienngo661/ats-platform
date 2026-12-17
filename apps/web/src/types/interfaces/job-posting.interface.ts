import { IJobPosting, IPaginatedResponse, IPublicOrganization } from "@ats-platform/types";
import { IApplicationDto } from "./application.interface";

export interface IJobPostingDto extends Omit<IJobPosting, 'salaryMin' | 'salaryMax' | 'parsedRequirements' | 'publishedAt'> {
    jobId: string;
    title: string;
    locationType: string;
    salaryMin?: number | null;
    salaryMax?: number | null;
    description?: string;
    parsedRequirements?: IParsedJobPostingDto | null;
    status?: string;
    publishedAt?: string | null;
    createdAt?: string;
    /** Sent with one posting only, not with the list. */
    organization?: IPublicOrganization;
    department?: {
        departmentId: string;
        name: string;
        description?: string | null;
        color?: string | null;
    };
    category?: {
        categoryId: string;
        name: string;
    } | null;
    recruiter?: {
        recruiterId: string;
        position?: string | null;
        department?: {
            departmentId: string;
            name: string;
        };
        user?: {
            fullName: string;
            email: string;
        };
    };
    jobPostingSkills?: {
        id: string;
        isRequired: boolean;
        skill: {
            skillId: string;
            name: string;
        };
    }[];
    applications?: IApplicationDto[];
}

export interface IParsedJdRequirements {
    minimum_experience_years: number | null;
    education_level: 'Certificate' | 'Diploma' | 'Bachelor' | 'Master' | 'PhD' | null;
    hard_skills: string[];
    soft_skills: string[];
    languages: string[];
}

export interface IParsedJobPostingDto {
    job_summary: string | null;
    responsibilities: string[];
    requirements: IParsedJdRequirements;
    nice_to_haves: string[];
    benefits: string[];
}

export interface IFindJobPostingsQuery {
    status?: string;
    locationType?: string;
    departmentId?: string;
    categoryId?: string;
    search?: string;
    salaryMin?: number;
    salaryMax?: number;
    skillIds?: string[];
    page?: number;
    limit?: number;
}

/** What the public job board can be filtered by (GET /job-postings/filter-options). */
export interface IJobFilterOptions {
    skills: { skillId: string; name: string }[];
}

export type IPaginatedJobPostings = IPaginatedResponse<IJobPostingDto>;
