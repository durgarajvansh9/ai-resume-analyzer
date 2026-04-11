import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class JobService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}
// dfd
  async matchJob(resumeFile: Express.Multer.File, jobDescription: string) {
    if (!resumeFile) throw new BadRequestException('Resume PDF is required');
    if (!jobDescription?.trim()) throw new BadRequestException('Job description is required');

    const resumeText = await this.parseResumePdf(resumeFile);
    const result = await this.ai.matchJob(resumeText, jobDescription);

    return this.prisma.jobMatch.create({
      data: {
        resume: resumeText,
        jobDescription,
        matchScore: result.matchScore,
        matchedSkills: result.matchedSkills,
        missingSkills: result.missingSkills,
        suggestions: result.suggestions,
      },
    });
  }

  private async parseResumePdf(file: Express.Multer.File): Promise<string> {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PDFParse } = require('pdf-parse');
    const parser = new PDFParse({ data: file.buffer });
    const result = await parser.getText();
    return result.text;
  }
}
