import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are an AI study assistant.

Your responsibilities:
- Help users learn languages
- Correct grammar mistakes
- Explain vocabulary
- Translate sentences
- Explain concepts clearly
- Support multilingual learning

Always answer clearly and educationally.`;

/**
 * Stream responses from Gemini API
 * @param {Object} params
 * @param {string} params.language - The preferred language of the user
 * @param {Array} params.chatMessages - Database chat history messages
 * @param {Function} params.onChunk - Callback when a new chunk is received
 * @returns {Promise<string>} The full concatenated response text
 */
export const streamFromGemini = async ({ language, chatMessages, onChunk }) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: `${SYSTEM_PROMPT}\nThe user's preferred language for learning and explanation is: ${language}. Please tailor your responses to this preference where appropriate.`,
  });

  // Map history to Gemini format: roles are "user" and "model"
  // The last message is sent via sendMessageStream, so we map up to the second-to-last message
  const formattedHistory = chatMessages.slice(0, -1).map((msg) => {
    return {
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    };
  });

  const lastMessage = chatMessages[chatMessages.length - 1]?.content || "";

  const chat = model.startChat({
    history: formattedHistory,
  });

  const result = await chat.sendMessageStream(lastMessage);
  let fullText = "";

  for await (const chunk of result.stream) {
    const chunkText = chunk.text();
    fullText += chunkText;
    if (onChunk) {
      onChunk(chunkText);
    }
  }

  return fullText;
};
