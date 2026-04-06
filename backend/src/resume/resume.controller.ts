import { Controller, Post, Body } from '@nestjs/common';
import { ResumeService } from './resume.service';

@Controller('resume')
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @Post('analyze')
  analyze(@Body() body: { content: string }) {
    return this.resumeService.analyzeResume(body.content);
  }
}