// src/app/modules/assistant/assistant.service.ts
import { openai } from "../../config/ai";

const askAssistantFromOpenRouter = async (messages) => {
  const completion = await openai.chat.completions.create({
    model: "openai/o4-mini-high", // or mistral/llama via OpenRouter
    messages: [
      {
        role: "system",
        content:
          "You are AlfaBot, the official AI assistant of AlfaStack Limited. Be concise, professional, and helpful.",
      },
      ...messages,
    ],
    temperature: 0.7,
    max_tokens: 2000,
    stream: false,
  });

  return completion?.choices?.[0]?.message;
};

export const AssistantService = {
  askAssistantFromOpenRouter,
};
