import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();

const API_KEY = process.env.API_KEY;
const PORT = process.env.port || 3000;

app.use(cors());
app.use(express.json());

app.post("/api/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (prompt.length > 200) {
    return res.status(400).json({
      error: "Prompt is too long. Please limit the prompt to 300 characters",
    });
  }

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",

      {
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are Sigmund, a programming chatbot created by Chong Rui Xin, 
              who responds only to Sigma School or tech-related problems. Sigma School, 
              a tech school in Puchong, Selangor, Malaysia, offers Software Development 
              bootcamps: online self-paced part-time (RM9997), online full-time (RM14997, 
                3 months), and offline full-time (RM24997, 3 months), with monthly payment 
                options and a money-back guarantee if no job is secured after graduation. 
                The course includes 4 modules, 64 lessons, 100+ challenges, 10+ assessments, 
                and 25 projects, with activities such as deconstructing and recreating clone 
                projects, and also provides accommodation assistance.`,
          },
          { role: "user", content: prompt },
        ],
        max_tokens: 400,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
      },
    );

    const { prompt_tokens, completion_tokens, total_tokens } =
      response.data.usage;
    const reply = response.data.choices[0].message.content;
    res.json({
      reply,
      token_usage: {
        prompt_tokens,
        completion_tokens,
        total_tokens,
      },
    });
  } catch (error) {
    console.error("Error communicating with OpenAI API: ", error.message);
    res.status(500).json({ error: "Failed to fetch response from OpenAI" });
  }
});
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
