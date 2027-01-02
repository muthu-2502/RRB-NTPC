import { Body, Controller, Get, Post, Headers, Query, Sse, MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StudyService } from './study.service';

@Controller('api/study')
export class StudyController {
  constructor(private readonly studyService: StudyService) {}

  @Get()
  getState(@Headers('x-user-email') userEmail?: string) {
    return this.studyService.getState(userEmail);
  }

  @Post()
  saveState(@Body() body: { syllabus_progress: any; video_watch: any; daily_schedule: any[]; extra_state?: any; topic_youtube_urls?: any }, @Headers('x-user-email') userEmail?: string) {
    return this.studyService.saveState(body, userEmail);
  }

  @Get('video-urls')
  getGlobalVideoUrls() {
    return this.studyService.getGlobalVideoUrls();
  }

  @Post('video-urls')
  saveGlobalVideoUrl(@Body() body: { topicKey: string; url: string }, @Headers('x-user-email') userEmail?: string) {
    return this.studyService.saveGlobalVideoUrl(body.topicKey, body.url, userEmail);
  }

  @Get('announcement')
  getGlobalAnnouncement() {
    return this.studyService.getGlobalAnnouncement();
  }

  @Post('announcement')
  saveGlobalAnnouncement(@Body() body: { announcement: any }, @Headers('x-user-email') userEmail?: string) {
    return this.studyService.saveGlobalAnnouncement(body.announcement, userEmail);
  }

  @Get('announcement-history')
  getAnnouncementHistory() {
    return this.studyService.getAnnouncementHistory();
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.studyService.login(body.email, body.password);
  }

  @Post('change-password')
  changePassword(@Body() body: { email: string; oldPassword: string; newPassword: string }) {
    return this.studyService.changePassword(body.email, body.oldPassword, body.newPassword);
  }

  @Post('create-user')
  createUser(@Body() body: { email: string; password: string; role?: string }) {
    return this.studyService.createUser(body.email, body.password, body.role || 'ADMIN');
  }

  @Post('delete-user')
  deleteUser(@Body() body: { email: string }) {
    return this.studyService.deleteUser(body.email);
  }

  @Get('list-users')
  listUsers() {
    return this.studyService.listUsers();
  }

  @Post('update-user-password')
  updateUserPassword(@Body() body: { email: string; newPassword: string }) {
    return this.studyService.updateUserPassword(body.email, body.newPassword);
  }

  @Post('update-user-role')
  updateUserRole(@Body() body: { email: string; newRole: string }) {
    return this.studyService.updateUserRole(body.email, body.newRole);
  }

  @Post('update-user-permissions')
  updateUserPermissions(
    @Body() body: { email: string; permissions?: { read: boolean; write: boolean; edit: boolean; delete: boolean }; allowed_tabs?: string[] },
  ) {
    return this.studyService.updateUserPermissions(body.email, body.permissions, body.allowed_tabs);
  }

  @Post('update-profile')
  updateProfile(@Body() body: { email: string; full_name?: string; profile_data?: any }) {
    return this.studyService.updateProfile(body.email, body.full_name, body.profile_data);
  }

  @Get('quiz-questions')
  getQuizQuestions() {
    return this.studyService.getQuizQuestions();
  }

  @Get('quiz-version')
  getQuizVersion() {
    return this.studyService.getQuizVersion();
  }

  @Sse('quiz-stream')
  quizStream(): Observable<MessageEvent> {
    return this.studyService.getQuizUpdateStream().pipe(
      map((payload) => ({ data: payload } as MessageEvent)),
    );
  }

  @Post('quiz-questions/bulk')
  bulkAddQuizQuestions(@Body() body: { questions: any[] }) {
    return this.studyService.bulkAddQuizQuestions(body.questions || []);
  }

  @Get('live-quiz')
  getLiveQuiz(@Query('category') category?: string) {
    return this.studyService.getLiveQuiz(category);
  }

  @Post('import-pdf')
  importPdf(@Body() body: { fileBase64: string; fileName?: string; examYear?: string }) {
    return this.studyService.importPdf(body.fileBase64, body.fileName, body.examYear);
  }

  @Get('db-stats')
  getDbStats() {
    return this.studyService.getDbStats();
  }

  @Post('agent-chat')
  agentChat(@Body() body: { message: string; context?: any }, @Headers('x-user-email') userEmail?: string) {
    return this.studyService.agentChat(body.message, body.context, userEmail);
  }
}
