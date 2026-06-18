import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JobService } from './job.service';
import { JwtGuard } from 'src/auth/jwt';

type AuthRequest = Request & { user: { id: number } };

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}
  @Get(':id')
  @UseGuards(JwtGuard)
  getJob(@Req() req: AuthRequest, @Param('id', ParseIntPipe) jobId: number) {
    return this.jobService.getJob(jobId, req.user.id);
  }
}
