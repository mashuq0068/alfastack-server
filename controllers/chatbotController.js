// src/app/modules/assistant/assistant.controller.ts

import { AssistantService } from "../services/chatbotService";


const askFromAssistant = async (req, Response) => {
  try {
    const { messages } = req.body; // frontend sends [{ role, content }]
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, message: "Invalid messages format" });
    }

    const result = await AssistantService.askAssistantFromOpenRouter(messages);

    return res.status(200).json({
      success: true,
      message: "Response from AlfaBot",
      data: result,
    });
  } catch (error) {
    console.error("Assistant Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong with AlfaBot",
      error: error.message,
    });
  }
};

export const AssistantController = {
  askFromAssistant,
};
