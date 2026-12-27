import { Body, Controller, Get, Post } from '@nestjs/common';
import { StudyService } from './study.service';

@Controller('api/study')
export class StudyController {
  constructor(private readonly studyService: StudyService) {}

  @Get()
  getState() {
    return this.studyService.getState();
  }

  @Post()
  saveState(@Body() body: { syllabus_progress: any; video_watch: any; daily_schedule: any[] }) {
    return this.studyService.saveState(body);
  }
}
