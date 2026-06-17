import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Status } from 'generated/prisma/enums';
import sharp from 'sharp';
import { PrismaService } from 'src/prisma';
import * as fs from 'fs/promises';
import path from 'path';

@Processor('image-processing', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
})
export class ImageProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job): Promise<void> {
    const { jobId, filePath, uniqueName } = job.data as {
      jobId: number;
      filePath: string;
      uniqueName: string;
    };

    try {
      const updateJob = await this.prisma.job.update({
        where: { id: Number(jobId) },
        data: { status: Status.processing },
      });

      console.log(`Job ${updateJob.id} status is ${updateJob.status}`);

      await fs.mkdir('uploads/thumbnail', { recursive: true });
      await fs.mkdir('uploads/medium', { recursive: true });

      const filePathThumb = path.join(
        process.cwd(),
        'uploads/thumbnail',
        uniqueName,
      );
      const filePathMedium = path.join(
        process.cwd(),
        'uploads/medium',
        uniqueName,
      );

      await sharp(filePath).resize(150, 150).toFile(filePathThumb);
      await sharp(filePath).resize(800, 600).toFile(filePathMedium);

      const newUpdateJob = await this.prisma.job.update({
        where: { id: Number(jobId) },
        data: {
          status: Status.done,
          thumbnailPath: filePathThumb,
          mediumPath: filePathMedium,
        },
      });

      console.log(`Job ${newUpdateJob.id} status is ${newUpdateJob.status}`);
    } catch (error) {
      await this.prisma.job.update({
        where: { id: Number(jobId) },
        data: { status: Status.failed },
      });
      throw error;
    }
  }
}
