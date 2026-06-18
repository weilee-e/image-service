import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma';

@Injectable()
export class JobService {
  constructor(private readonly prisma: PrismaService) {}

  async getJob(jobId: number, userId: number) {
    const trueOwner = await this.prisma.job.findFirst({
      where: { id: jobId, userId: userId },
    });
    if (!trueOwner) {
      throw new BadRequestException('Job not found or you are not owner');
    }

    return trueOwner;
  }
}
