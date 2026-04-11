import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly apiKey = process.env.GROQ_API_KEY;
  private readonly apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly model = 'llama-3.3-70b-versatile';

  private async callGroq(prompt: string): Promise<string> {
    if (!this.apiKey) throw new Error('GROQ_API_KEY is not set');

    const res = await axios.post(
      this.apiUrl,
      {
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    return res.data.choices[0].message.content;
  }

  private parseJson<T>(raw: string): T {
    // Strip markdown code fences if model wraps response in ```json ... ```
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    return JSON.parse(cleaned);
  }

  async generateQuestions(
    role: string,
    difficulty: string,
  ): Promise<{ question: string }[]> {
    const prompt = `
You are a senior technical interviewer.
Generate exactly 7 interview questions for a ${role} developer at ${difficulty} difficulty.

Return ONLY a JSON array like:
[
  { "question": "..." },
  { "question": "..." }
]
No explanation, no markdown, just the JSON array.
`;
    const raw = await this.callGroq(prompt);
    return this.parseJson(raw);
  }

  async evaluateAnswer(
    question: string,
    answer: string,
  ): Promise<{ score: number; feedback: string; improvements: string }> {
    const prompt = `
You are a strict but fair technical interviewer.
Evaluate the following interview answer.

Question: ${question}
Answer: ${answer}

Return ONLY a JSON object like:
{
  "score": <number 0-100>,
  "feedback": "<what was good>",
  "improvements": "<what could be better>"
}
No explanation, no markdown, just the JSON object.
`;
    const raw = await this.callGroq(prompt);
    return this.parseJson(raw);
  }

  async matchJob(
    resume: string,
    jobDescription: string,
  ): Promise<{
    matchScore: number;
    matchedSkills: string[];
    missingSkills: string[];
    suggestions: string;
  }> {
    const prompt = `
You are an expert career advisor and ATS system.
Analyze how well this resume matches the job description.

Resume:
${resume}

Job Description:
${jobDescription}

Return ONLY a JSON object like:
{
  "matchScore": <number 0-100>,
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "suggestions": "<actionable advice to improve the match>"
}
No explanation, no markdown, just the JSON object.
`;
    const raw = await this.callGroq(prompt);
    return this.parseJson(raw);
  }
}
