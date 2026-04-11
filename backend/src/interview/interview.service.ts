import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { StartInterviewDto } from './dto/start-interview.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@Injectable()
export class InterviewService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async startSession(dto: StartInterviewDto) {
    const questions = await this.ai.generateQuestions(dto.role, dto.difficulty);

    const session = await this.prisma.interviewSession.create({
      data: {
        role: dto.role,
        difficulty: dto.difficulty,
        questions: {
          create: questions.map((q, i) => ({
            question: q.question,
            order: i + 1,
          })),
        },
      },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    return session;
  }

  async submitAnswer(dto: SubmitAnswerDto) {
    const question = await this.prisma.interviewQuestion.findUnique({
      where: { id: dto.questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    const evaluation = await this.ai.evaluateAnswer(
      question.question,
      dto.answer,
    );

    const answer = await this.prisma.interviewAnswer.upsert({
      where: { questionId: dto.questionId },
      update: {
        answer: dto.answer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        improvements: evaluation.improvements,
      },
      create: {
        questionId: dto.questionId,
        answer: dto.answer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        improvements: evaluation.improvements,
      },
    });

    return answer;
  }

  async getResult(sessionId: string) {
    const session = await this.prisma.interviewSession.findUnique({
      where: { id: sessionId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: { answer: true },
        },
      },
    });
    if (!session) throw new NotFoundException('Session not found');

    const answered = session.questions.filter((q) => q.answer);
    const avgScore =
      answered.length > 0
        ? Math.round(
            answered.reduce((sum, q) => sum + (q.answer?.score ?? 0), 0) /
              answered.length,
          )
        : null;

    return { ...session, averageScore: avgScore };
  }
}
