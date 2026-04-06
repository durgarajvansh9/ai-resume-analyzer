import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ResumeService {

  async analyzeResume(content: string) {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=YOUR_API_KEY`,
        {
          contents: [
            {
              parts: [
                {
                  text: `Analyze this resume and give score out of 100 with suggestions: ${content}`,
                },
              ],
            },
          ],
        }
      );

      return response.data;

    } catch (error) {
      console.error('AI Error:', error?.response?.data || error.message);
      throw new Error('AI analysis failed');
    }
  }
}