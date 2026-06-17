import { Module } from '@nestjs/common';
import { ImageModule } from './image/image.module';
import { JobModule } from './job/job.module';
import { PrismaModule } from './prisma';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user';
import { BullModule } from '@nestjs/bullmq';

BullModule.forRoot({
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

BullModule.registerQueue({
  name: 'image-processing',
});

@Module({
  imports: [ImageModule, JobModule, PrismaModule, AuthModule, UserModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
