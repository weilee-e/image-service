import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from 'src/prisma';
import * as fs from 'fs/promises';
import path from 'path';

@Injectable()
export class ImageService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('image-processing') private imageQueue: Queue,
  ) {}

  async uploadImage(file: Express.Multer.File, userId: number) {
    await fs.mkdir('uploads/original', { recursive: true });

    const uniqueName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(process.cwd(), 'uploads/original', uniqueName);

    await fs.writeFile(filePath, file.buffer);

    const newJob = await this.prisma.job.create({
      data: { userId: userId, originalPath: filePath },
    });

    await this.imageQueue.add(
      'resize',
      { jobId: newJob.id, filePath: filePath, uniqueName: uniqueName },
      { removeOnComplete: 100, removeOnFail: 1000 },
    );

    return newJob.id;
  }
}
