// index.js
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import contactRoutes from "./routes/contactRoute.js";
import cors from "cors";
import OpenAI from "openai";
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", contactRoutes);

const PORT = process.env.PORT || 5000;
app.get("/", (req, res) => {
  res.send("App is running");
});

app.get("/blogger-feed", async (req, res) => {
  try {
    const response = await fetch(
      "https://alfastack.blogspot.com/feeds/posts/default?alt=json"
    );
    const data = await response.json(); // Or .json() depending on the feed format
    res.send(data);
  } catch (error) {
    console.error("Error fetching Blogger feed:", error);
    res.status(500).send("Error fetching feed");
  }
});

const openai = new OpenAI({
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});
console.log( process.env.OPEN_ROUTER_API_KEY);

// Predefined bot replies
const botReplies = {
  "Main Menu": {
    reply: "👋 Hi, I'm <b>AlfaBot</b>! How can I help you today?",
    options: ["Solutions", "Contact", "Book a Demo"],
  },
  Solutions: {
    reply: "We offer several solutions. Which one interests you?",
    options: [
      "ERP Solutions",
      "AI Automation",
      "Robotics",
      "Edge Computing",
      "Digital Transformation",
      "AlfaERP Mobile",
    ],
  },
  "ERP Solutions": {
    reply: `<b>ERP Solutions</b><br/>
AlfaStack ERP streamlines operations, unifies data, and provides <b>real-time insights</b>.<br/>
➡ Helps manufacturers optimize production and <b>reduce costs</b>.<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  "AI Automation": {
    reply: `<b>AI Workflow Automation</b><br/>
We use <b>intelligent workflows</b>, computer vision, and predictive analytics to:<br/>
- Automate repetitive tasks<br/>
- Improve decision-making<br/>
- Enhance efficiency<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  Robotics: {
    reply: `<b>Robotics</b><br/>
We integrate robotics into <b>manufacturing and logistics</b> to:<br/>
- Improve precision<br/>
- Reduce downtime<br/>
- Enable smart automation<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  "Edge Computing": {
    reply: `<b>Edge Computing</b><br/>
AlfaStack enables data processing closer to where it’s generated.<br/>
✅ Lower latency<br/>
✅ Real-time monitoring<br/>
✅ Supports Industry 4.0<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  "Digital Transformation": {
    reply: `<b>Digital Transformation</b><br/>
We guide organizations in:<br/>
- Modernizing processes<br/>
- Adopting Industry 4.0<br/>
- Training teams effectively<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  "AlfaERP Mobile": {
    reply: `<b>AlfaERP Mobile</b><br/>
Our mobile-first solution for <b>field operations and ERP on-the-go</b>.<br/>
- Access ERP anywhere<br/>
- Track real-time data<br/>
- Manage teams efficiently<br/><br/>
Would you like to talk with us about this solution?`,
    options: ["Yes, I want to talk", "Not now"],
  },
  "Yes, I want to talk": {
    reply: `📝 You can book a consultation for our services:<br/>
- 📱 <a href="/contact" class="underline ">Initial Consultation</a><br/>
- 🤖 <a href="/transformation-readiness" class="underline ">Detailed Consultation</a><br/>
- 🌐 <a href="/alfaerp-mobile-inquiry" class="underline ">AlfaERP Mobile Consultation</a>`,
    options: ["Main Menu"],
  },
  "Not now": {
    reply: "👍 No worries! You can always return to the main menu when ready.",
    options: ["Main Menu"],
  },
  "Book a Demo": {
    reply: `📌 Book a <b>Demo Session</b> here:<br/>
<a href="/demo-call" class="underline text-blue-300">Book Demo</a>`,
    options: ["Main Menu"],
  },
  Contact: {
    reply: `📝 You can book a consultation for our services:<br/>
- 📱 <a href="/contact" class="underline ">Initial Consultation</a><br/>
- 🤖 <a href="/transformation-readiness" class="underline ">Detailed Consultation</a><br/>
- 🌐 <a href="/alfaerp-mobile-inquiry" class="underline ">AlfaERP Mobile Consultation</a>`,
    options: ["Main Menu"],
  },
};

// Chat endpoint
app.post("/chat", async (req, res) => {
  const { userText, model = "moonshotai/kimi-dev-72b:free" } = req.body;
  if (!userText) return res.status(400).json({ error: "userText is required" });

  const botRepliesArray = Object.entries(botReplies).map(
    ([intent, { reply, options }]) => ({
      intent,
      reply,
      options,
    })
  );

  const systemPrompt = `
You are AlfaBot, an AI assistant for AlfaStack.
You only answer about AlfaStack services: ERP, AI Automation, Robotics, Edge Computing, Digital Transformation, AlfaERP Mobile.
Use the following menu structure and options to guide your responses:

${JSON.stringify(botRepliesArray, null, 2)}

Rules:
- If user chooses an option exactly, respond with the corresponding reply.
- Suggest the next available options after your reply.
- If user asks something outside the menu, politely redirect back to Main Menu or suggest a relevant option.
- Never make up unrelated answers.
- if want to talk with us go with these : ${`📝 You can book a consultation for our services:<br/>
- 📱 <a href="/contact" class="underline ">Initial Consultation</a><br/>
- 🤖 <a href="/transformation-readiness" class="underline ">Detailed Consultation</a><br/>
- 🌐 <a href="/alfaerp-mobile-inquiry" class="underline ">AlfaERP Mobile Consultation</a>`}
`;

  const maxRetries = 3;
  let attempt = 0;
  let reply = "";

  while (attempt < maxRetries) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userText },
        ],
      });

      reply = completion.choices[0]?.message?.content;
      if (!reply) throw new Error("Empty response from model");
      return res.json({ reply });
    } catch (err) {
      attempt++;
      if (err.status === 429) {
        console.warn(`Rate limit hit, retrying (${attempt}/${maxRetries})...`);
        await new Promise((r) => setTimeout(r, 2000));
      } else {
        console.error("Error in /chat:", err);
        break;
      }
    }
  }

  // Fallback if retries fail
  reply =
    "⚠️ AlfaBot is temporarily overloaded. Please try again in a few moments, or explore our solutions manually: ERP, AI Automation, Robotics, Edge Computing, Digital Transformation, AlfaERP Mobile.";

  res.status(500).json({ reply });
});
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port: ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
