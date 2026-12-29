import { Body, Controller, Get, Post, Headers } from '@nestjs/common';
import { StudyService } from './study.service';

@Controller('api/study')
export class StudyController {
  constructor(private readonly studyService: StudyService) {}

  @Get()
  getState(@Headers('x-user-email') userEmail?: string) {
    return this.studyService.getState(userEmail);
  }

  @Post()
  saveState(@Body() body: { syllabus_progress: any; video_watch: any; daily_schedule: any[] }, @Headers('x-user-email') userEmail?: string) {
    return this.studyService.saveState(body, userEmail);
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
  updateProfile(@Body() body: { email: string; full_name?: string }) {
    return this.studyService.updateProfile(body.email, body.full_name);
  }
}
