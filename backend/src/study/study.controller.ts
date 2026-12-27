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

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.studyService.login(body.email, body.password);
  }

  @Post('change-password')
  changePassword(@Body() body: { email: string; oldPassword: string; newPassword: string }) {
    return this.studyService.changePassword(body.email, body.oldPassword, body.newPassword);
  }
}
