import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JobService } from './job.service';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Post('match')
  @UseInterceptors(FileInterceptor('resume'))
  match(
    @UploadedFile() resume: Express.Multer.File,
    @Body('jobDescription') jobDescription: string,
  ) {
    return this.jobService.matchJob(resume, jobDescription);
  }
}
