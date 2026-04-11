import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { InterviewService } from './interview.service';
import { StartInterviewDto } from './dto/start-interview.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@Controller('interview')
export class InterviewController {
  constructor(private readonly interviewService: InterviewService) {}

  @Post('start')
  start(@Body() dto: StartInterviewDto) {
    return this.interviewService.startSession(dto);
  }

  @Post('answer')
  answer(@Body() dto: SubmitAnswerDto) {
    return this.interviewService.submitAnswer(dto);
  }

  @Get('result/:id')
  result(@Param('id') id: string) {
    return this.interviewService.getResult(id);
  }
}
