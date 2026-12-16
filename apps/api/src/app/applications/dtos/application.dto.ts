import { ApplicationStatus } from '@ats-platform/database';
import {
    IsBoolean,
    IsEnum,
    IsIn,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateApplicationDto {
    @IsUUID()
    jobId: string;

    @IsUUID()
    cvId: string;
}

export class UpdateApplicationStatusDto {
    @IsEnum(ApplicationStatus)
    status: ApplicationStatus;

    @IsBoolean()
    @IsOptional()
    isReverted?: boolean;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsString()
    @IsOptional()
    rejectionReason?: string;
}

/** The columns of a Kanban board; cancelled applications have none. */
export const KANBAN_STATUSES = [
    ApplicationStatus.applied,
    ApplicationStatus.screening,
    ApplicationStatus.interview,
    ApplicationStatus.offer,
    ApplicationStatus.hired,
    ApplicationStatus.rejected,
] as const;
export type KanbanStatus = (typeof KANBAN_STATUSES)[number];

export class GetAllKanbanBoardQueryDto {
    @IsOptional()
    @IsIn(KANBAN_STATUSES)
    status?: KanbanStatus;
}

export class GetApplicationsByJobQueryDto {
    @IsOptional()
    @Transform(({ value }) => value === 'true' || value === true)
    @IsBoolean()
    includeCancelled?: boolean;

    @IsOptional()
    @Transform(({ value }) => parseInt(value, 10))
    @IsNumber()
    @Min(1)
    page?: number;

    @IsOptional()
    @Transform(({ value }) => parseInt(value, 10))
    @IsNumber()
    @Min(1)
    limit?: number;
}
