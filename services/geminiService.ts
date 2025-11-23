import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TriviaQuestion, Difficulty } from "../types";

// Initialize the client.
// Note: In a real production app, ensure API keys are handled securely.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questionText: { 
      type: Type.STRING,
      description: "The trivia question text, suitable for kids/teens."
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of exactly 4 possible answers.",
    },
    correctAnswerIndex: {
      type: Type.INTEGER,
      description: "The index (0-3) of the correct answer in the options array.",
    },
    funFact: {
      type: Type.STRING,
      description: "A short, interesting educational fact explaining the answer.",
    },
    difficulty: {
      type: Type.STRING,
      description: "The difficulty level generated.",
    },
    category: {
      type: Type.STRING,
      description: "The category of the question (e.g., Geography, History, Flags).",
    },
    visualPrompt: {
      type: Type.STRING,
      description: "A concise, descriptive visual prompt (5-10 words) to generate a high-quality image representing the answer or subject. E.g. 'The Eiffel Tower in Paris sunny day' or 'Detailed map of Brazil'. Avoid text in the image.",
    },
    hint: {
      type: Type.STRING,
      description: "A subtle text clue that helps the player answer the question without giving the answer away directly. Keep it short.",
    },
  },
  required: ["questionText", "options", "correctAnswerIndex", "funFact", "difficulty", "category", "visualPrompt", "hint"],
};

export const fetchTriviaQuestion = async (
  topic: string, 
  difficulty: Difficulty,
  previousQuestions: string[] = []
): Promise<TriviaQuestion | null> => {
  try {
    const prompt = `Generate a unique, engaging trivia question about ${topic} suitable for kids and teens. 
    Difficulty level: ${difficulty}.
    Ensure the visual prompt is descriptive enough to generate a relevant educational image.
    
    CRITICAL INSTRUCTION: Do NOT use any of the following questions (or very similar variations):
    ${previousQuestions.map(q => `- ${q}`).join('\n')}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) return null;

    return JSON.parse(text) as TriviaQuestion;
  } catch (error) {
    console.error("Error fetching trivia question:", error);
    // Fallback or retry logic could go here
    return null;
  }
};
