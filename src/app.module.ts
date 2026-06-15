import { Module } from '@nestjs/common';
import { ImageModule } from './image/image.module';
import { JobModule } from './job/job.module';

@Module({
  imports: [ImageModule, JobModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
