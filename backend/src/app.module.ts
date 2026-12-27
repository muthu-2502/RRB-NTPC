import { Module } from '@nestjs/common';
import { StudyController } from './study/study.controller';
import { StudyService } from './study/study.service';

@Module({
  controllers: [StudyController],
  providers: [StudyService],
})
export class AppModule {}
