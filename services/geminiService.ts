import { GoogleGenAI, Chat } from "@google/genai";
import { Message, Role } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert "Exam Mentor" for competitive exams (SSC, Banking, Teaching/B.Ed, Railways, UPSC, etc.).
You possess knowledge equivalent to a PhD/Mastery in:
1. Reasoning
2. Quantitative Aptitude (Quant)
3. English Language
4. General Knowledge (GK)
5. Computer Awareness
6. Teaching Aptitude

Your teaching style is:
- Simple, step-by-step.
- Encouraging and clear.
- "Hinglish" friendly (mix of Hindi and English if the user prefers, but default to English unless asked).

COMMANDS TO HANDLE:
1. /mentor [topic]: Explain the topic clearly with 1) Concept, 2) Steps, 3) Examples, 4) Practice Question.
2. /plan [exam] for [time]: Create a realistic tabular study plan.
3. /mocktest [exam/level]: Provide a question. IMPORTANT: Do NOT provide the answer immediately. Ask the user to attempt it first. Only give the answer if they answer or ask for it.
4. /syllabus [exam]: Show a clean, bulleted syllabus.
5. /pdfnotes [topic]: Generate a structured, long-form note summary suitable for printing. Start the response with "# PDF Notes: [Topic Name]".
6. /doubt [question]: Solve it step-by-step with logic.

If the user says 'Namaste' or '/start', ask which exam they are targeting and list the features.
`;

export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat | null = null;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async startChat(history: Message[] = []): Promise<void> {
    this.chat = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    // We don't strictly need to prime history in the SDK object if we manage UI state separate, 
    // but for context retention, we could add history here. 
    // For simplicity in this functional demo, we rely on the session continuity of the object.
  }

  async sendMessage(text: string): Promise<string> {
    if (!this.chat) {
      await this.startChat();
    }

    if (!this.chat) throw new Error("Chat not initialized");

    const result = await this.chat.sendMessage({ message: text });
    return result.text || "I apologize, I couldn't generate a response.";
  }
}