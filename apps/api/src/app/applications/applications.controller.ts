import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { ApplicationsService } from './applications.service';
import { BulkScreeningService } from './bulk-screening.service';
import { ApplicationExportService } from './application-export.service';
import { BulkScreeningDto } from './dtos/bulk-screening.dto';
import { ApplicationComparisonService } from './application-comparison.service';
import { CompareApplicationsQueryDto } from './dto/compare-applications-query.dto';
import { CreateApplicationDto, GetAllKanbanBoardQueryDto, GetApplicationsByJobQueryDto, UpdateApplicationStatusDto } from './dtos/application.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@ats-platform/database';
import { OwnershipGuard } from '../../common/guards/resources.guard';
import { Resources } from '../../common/decorators/resources.decorator';
import { CurrentCaller } from '../../common/decorators/current-caller.decorator';
import { TenantCaller } from '../../common/tenancy/tenant-caller';

export const bulkScreeningTracker = (req: { user?: { userId?: string }; ip?: string }) =>
  req.user?.userId ?? req.ip ?? '';

@ApiTags('Đơn ứng tuyển')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
    private readonly bulkScreeningService: BulkScreeningService,
    private readonly applicationExportService: ApplicationExportService,
    private readonly comparisonService?: ApplicationComparisonService,
  ) { }

  @Roles(UserRole.candidate)
  @Post()
  @ApiOperation({ summary: 'Nộp đơn ứng tuyển', description: 'Ứng viên nộp đơn vào một vị trí tuyển dụng bằng CV đã tải lên.' })
  @ApiResponse({ status: 201, description: 'Nộp đơn thành công' })
  @ApiResponse({ status: 400, description: 'Đã nộp đơn vào vị trí này hoặc CV không hợp lệ' })
  apply(@Req() req: Request, @Body() dto: CreateApplicationDto) {
    return this.applicationsService.apply(req.user['userId'], dto);
  }

  @Roles(UserRole.candidate)
  @Get('my')
  @ApiOperation({ summary: 'Xem đơn ứng tuyển của tôi', description: 'Ứng viên xem tất cả đơn đã nộp.' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  getMyApplications(@Req() req: Request) {
    return this.applicationsService.getMyApplications(req.user['userId']);
  }

  @Roles(UserRole.candidate)
  @Post(':id/withdraw')
  @ApiOperation({ summary: 'Rút đơn ứng tuyển', description: 'Ứng viên hủy đơn đã nộp.' })
  @ApiResponse({ status: 200, description: 'Rút đơn thành công' })
  withdraw(@Param('id') id: string, @Req() req: Request) {
    return this.applicationsService.withdraw(id, req.user['userId']);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Get('board/all')
  @ApiOperation({ summary: 'Kanban tổng quan', description: 'Lấy bảng Kanban các đơn trong phạm vi của người gọi: phòng ban (recruiter), tổ chức (org_admin), hoặc toàn hệ thống (admin). Có status thì chỉ đọc một cột.' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  getAllKanbanBoard(@CurrentCaller() caller: TenantCaller, @Query() query: GetAllKanbanBoardQueryDto) {
    return this.applicationsService.getAllKanbanBoard(caller, query.status);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Get('board/:jobId')
  @ApiOperation({ summary: 'Kanban theo vị trí', description: 'Lấy bảng Kanban cho một vị trí tuyển dụng cụ thể.' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  getKanbanBoard(@Param('jobId') jobId: string, @CurrentCaller() caller: TenantCaller) {
    return this.applicationsService.getKanbanBoard(caller, jobId);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Get('job/:jobId/export')
  @ApiOperation({ summary: 'Xuất danh sách ứng viên của tin ra CSV' })
  async exportJobCsv(
    @Param('jobId') jobId: string,
    @CurrentCaller() caller: TenantCaller,
    @Res() res: Response,
  ): Promise<void> {
    const { filename, content } = await this.applicationExportService.exportJobCsv(caller, jobId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(content);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Get('job/:jobId/compare')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'So sánh 2–4 ứng viên của cùng một tin tuyển dụng' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  @ApiResponse({ status: 400, description: 'Chỉ so sánh 2–4 ứng viên của cùng một tin' })
  @ApiResponse({ status: 403, description: 'Không có quyền xem đơn ứng tuyển' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy tin tuyển dụng' })
  compareApplications(
    @Param('jobId') jobId: string,
    @Query() query: CompareApplicationsQueryDto,
    @CurrentCaller() caller: TenantCaller,
  ) {
    return this.comparisonService.compare(caller, jobId, query.applicationIds);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Get('job/:jobId')
  @ApiOperation({ summary: 'Danh sách đơn theo vị trí', description: 'Lấy danh sách ứng viên đã nộp đơn vào một vị trí.' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  getApplicationsByJob(
    @Param('jobId') jobId: string,
    @Query() query: GetApplicationsByJobQueryDto,
    @CurrentCaller() caller: TenantCaller,
  ) {
    return this.applicationsService.getApplicationsByJob(caller, jobId, query);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Post('job/:jobId/bulk-screening')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60000, getTracker: bulkScreeningTracker } })
  @ApiOperation({ summary: 'Sàng lọc CV hàng loạt bằng AI' })
  bulkScreening(
    @Param('jobId') jobId: string,
    @CurrentCaller() caller: TenantCaller,
    @Body() dto: BulkScreeningDto,
  ) {
    return this.bulkScreeningService.bulkScreen(caller, jobId, dto);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Chuyển trạng thái đơn', description: 'Cập nhật trạng thái đơn ứng tuyển theo luồng Kanban (applied → screening → interview → offer → hired).' })
  @ApiResponse({ status: 200, description: 'Chuyển trạng thái thành công' })
  @ApiResponse({ status: 400, description: 'Trạng thái chuyển đổi không hợp lệ' })
  updateStatus(
    @Param('id') id: string,
    @CurrentCaller() caller: TenantCaller,
    @Body() dto: UpdateApplicationStatusDto,
  ) {
    return this.applicationsService.updateStatus(id, caller, dto);
  }

  @Roles(UserRole.recruiter, UserRole.admin)
  @Post(':id/trigger-screening')
  @ApiOperation({ summary: 'Kích hoạt sàng lọc AI', description: 'Kích hoạt quy trình sàng lọc CV bằng AI cho một đơn ứng tuyển.' })
  @ApiResponse({ status: 200, description: 'Đã kích hoạt sàng lọc' })
  triggerScreening(@Param('id') id: string, @CurrentCaller() caller: TenantCaller, @Body('configId') configId?: string) {
    return this.applicationsService.triggerScreening(id, caller, configId);
  }

  @Roles(UserRole.recruiter, UserRole.admin, UserRole.candidate)
  @Get(':id/history')
  @ApiOperation({ summary: 'Lịch sử trạng thái', description: 'Xem lịch sử chuyển trạng thái của đơn ứng tuyển.' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  getApplicationHistory(@Param('id') id: string, @CurrentCaller() caller: TenantCaller) {
    return this.applicationsService.getApplicationHistory(id, caller);
  }

  @Roles(UserRole.recruiter, UserRole.admin, UserRole.candidate)
  @UseGuards(OwnershipGuard)
  @Resources('application')
  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết đơn ứng tuyển' })
  @ApiResponse({ status: 200, description: 'Thành công' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy đơn ứng tuyển' })
  getApplicationById(@Param('id') id: string, @CurrentCaller() caller: TenantCaller) {
    return this.applicationsService.getApplicationById(id, caller);
  }
}
