import { Injectable } from '@nestjs/common';
import axios from 'axios';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require('pdf-parse');

@Injectable()
export class ResumeService {
  async processResume(file: Express.Multer.File) {
    const parser = new PDFParse({ data: file.buffer });
    const result = await parser.getText();
    const extractedText = result.text;

    const aiResponse = await this.analyzeResume(extractedText);

    return aiResponse;
  }

  async analyzeResume(content: string) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error('GROQ_API_KEY is not set');

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'user',
            content: `Analyze this resume and give a score out of 100 with improvement suggestions:\n\n${content}`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    return { text: response.data.choices[0].message.content };
  }
}
