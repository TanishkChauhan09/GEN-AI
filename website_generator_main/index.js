
import express from "express";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import { exec } from "child_process";
import { promisify } from "util";
import os from "os";
import fs from "fs/promises";
import { readFileSync } from "fs";

const platform = os.platform();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadEnv(startDir) {
  let currentDir = startDir;

  while (true) {
    try {
      const env = readFileSync(path.join(currentDir, ".env"), "utf-8");
      for (const line of env.split(/\r?\n/)) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (!match || match[1].startsWith("#")) continue;
        const value = (match[2] || "").replace(/^['"]|['"]$/g, "");
        process.env[match[1]] ??= value;
      }
      return;
    } catch (error) {
      const parentDir = path.dirname(currentDir);
      if (parentDir === currentDir) return;
      currentDir = parentDir;
    }
  }
}

loadEnv(__dirname);

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing. Add it to your .env file.");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const asyncExecute = promisify(exec);
const history = [];

// 🛠 Express Setup
const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // Serve frontend

// ========== TOOLS ==========
async function executecommand({ command }) {
  try {
    const { stdout, stderr } = await asyncExecute(command);
    if (stderr) {
      return `Error: ${stderr}`;
    } else {
      return `Successfully executed: ${stdout}`;
    }
  } catch (error) {
    return `Error: ${error}`;
  }
}

async function writeFileContent({ path, content }) {
  try {
    await fs.writeFile(path, content, "utf-8");
    return `Successfully wrote content to ${path}`;
  } catch (error) {
    return `Error writing file: ${error}`;
  }
}

const availabletools = {
  executecommand,
  writeFileContent
};

// ========== MAIN AI LOGIC ==========
async function runaiagents(userproblem) {
  history.push({
    role: "user",
    parts: [{ text: userproblem }],
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: history,
    config: {
      systemInstruction: `You are an expert frontend website developer... (same as your big systemInstruction)`,
      tools: [{
        functionDeclarations: [
          {
            name: "executecommand",
            description: "Execute terminal commands",
            parameters: {
              type: "object",
              properties: { command: { type: "string" } },
              required: ["command"],
            },
          },
          {
            name: "writeFileContent",
            description: "Write file content",
            parameters: {
              type: "object",
              properties: {
                path: { type: "string" },
                content: { type: "string" },
              },
              required: ["path", "content"],
            },
          },
        ],
      }],
    },
  });

  return response.text || "Website created successfully!";
}

// ========== EXPRESS API ==========
app.post("/generate", async (req, res) => {
  const { query } = req.body;
  const result = await runaiagents(query);
  res.json({ result });
});

// Start server
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
