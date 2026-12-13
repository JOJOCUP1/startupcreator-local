// telegram-bot.js
// Remote control for Autonomous Startup Builder
// Setup: npm install node-telegram-bot-api dotenv
// Run: node telegram-bot.js

require("dotenv").config({ path: ".env.local" });
const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");
const path = require("path");
const { spawn, execSync } = require("child_process");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ALLOWED_CHAT_ID = process.env.TELEGRAM_CHAT_ID; // your personal chat ID

if (!TOKEN || !ALLOWED_CHAT_ID) {
  console.error("❌ Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in .env.local");
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });
let agentProcess = null;
let isPaused = false;

// ── Helpers ──────────────────────────────────────────────────────────────────

function isAuthorized(chatId) {
  return String(chatId) === String(ALLOWED_CHAT_ID);
}

function readFile(filename, lines = null) {
  const filePath = path.join(__dirname, filename);
  if (!fs.existsSync(filePath)) return `⚠️ ${filename} not found yet.`;
  const content = fs.readFileSync(filePath, "utf8");
  if (!lines) return content;
  const allLines = content.trim().split("\n");
  return allLines.slice(-lines).join("\n");
}

function appendLog(message) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [TELEGRAM] ${message}\n`;
  fs.appendFileSync(path.join(__dirname, "AGENT_LOG.md"), line);
}

function getStatus() {
  const checkpoint = readFile("CHECKPOINT.md");
  const blockers = readFile("BLOCKERS.md");
  const agentRunning = agentProcess !== null;

  return [
    `*📊 Agent Status*`,
    `• Running: ${agentRunning ? "✅ Yes" : "❌ No"}`,
    `• Paused: ${isPaused ? "⏸️ Yes" : "▶️ No"}`,
    ``,
    `*Last Checkpoint:*`,
    "```",
    checkpoint.slice(0, 800),
    "```",
    blockers !== "⚠️ BLOCKERS.md not found yet."
      ? `\n*Blockers:*\n\`\`\`\n${blockers.slice(0, 400)}\n\`\`\``
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function startAgent(command) {
  if (agentProcess) {
    return "⚠️ Agent is already running. Send /stop first.";
  }

  const geminiCommand = command || "autonomous mode — run full startup builder pipeline";

  appendLog(`Starting agent with: ${geminiCommand}`);

  // Write command to a file that Gemini reads
  fs.writeFileSync(path.join(__dirname, "NEXT_COMMAND.txt"), geminiCommand);

  agentProcess = spawn(
    "gemini",
    ["--yolo", `"${geminiCommand}"`],
    {
      cwd: __dirname,
      shell: true,
      stdio: ["pipe", "pipe", "pipe"],
    }
  );

  agentProcess.stdout.on("data", (data) => {
    const text = data.toString().trim();
    if (text.length > 0) {
      appendLog(`STDOUT: ${text.slice(0, 200)}`);
      // Send important milestones to Telegram
      if (
        text.includes("CHECKPOINT") ||
        text.includes("LIVE_URL") ||
        text.includes("ERROR") ||
        text.includes("✅") ||
        text.includes("❌")
      ) {
        bot.sendMessage(ALLOWED_CHAT_ID, `🤖 Agent: ${text.slice(0, 300)}`);
      }
    }
  });

  agentProcess.stderr.on("data", (data) => {
    const text = data.toString().trim();
    if (text.length > 0) {
      appendLog(`STDERR: ${text.slice(0, 200)}`);
    }
  });

  agentProcess.on("close", (code) => {
    appendLog(`Agent process exited with code ${code}`);
    bot.sendMessage(
      ALLOWED_CHAT_ID,
      `🏁 Agent finished (exit code: ${code})\n\nSend /report to see the full output.`
    );
    agentProcess = null;
  });

  return "🚀 Agent started! I'll notify you at each checkpoint.";
}

function stopAgent() {
  if (!agentProcess) return "ℹ️ No agent is running.";
  agentProcess.kill("SIGTERM");
  agentProcess = null;
  isPaused = false;
  appendLog("Agent stopped by Telegram command");
  return "🛑 Agent stopped. State saved in CHECKPOINT.md";
}

// ── Command Handlers ──────────────────────────────────────────────────────────

bot.onText(/\/start/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  bot.sendMessage(
    msg.chat.id,
    [
      "👋 *Startup Builder Remote Control*",
      "",
      "Available commands:",
      "• /auto — Start full pipeline",
      "• /status — Current phase & checkpoint",
      "• /pause — Pause after current step",
      "• /resume — Continue from checkpoint",
      "• /stop — Stop immediately",
      "• /log — Last 20 lines of agent log",
      "• /blockers — Show blockers",
      "• /report — Send final report",
      "• /deploy — Force deploy current state",
      "• /restart — Start from scratch",
    ].join("\n"),
    { parse_mode: "Markdown" }
  );
});

bot.onText(/\/auto/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  const result = startAgent("autonomous mode on — run full startup builder pipeline from phase 1");
  bot.sendMessage(msg.chat.id, result);
});

bot.onText(/\/status/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  bot.sendMessage(msg.chat.id, getStatus(), { parse_mode: "Markdown" });
});

bot.onText(/\/stop/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  bot.sendMessage(msg.chat.id, stopAgent());
});

bot.onText(/\/pause/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  isPaused = true;
  fs.writeFileSync(path.join(__dirname, "PAUSE_SIGNAL.txt"), "pause");
  appendLog("Pause signal sent by Telegram");
  bot.sendMessage(msg.chat.id, "⏸️ Pause signal sent. Agent will stop after current step.");
});

bot.onText(/\/resume/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  if (fs.existsSync(path.join(__dirname, "PAUSE_SIGNAL.txt"))) {
    fs.unlinkSync(path.join(__dirname, "PAUSE_SIGNAL.txt"));
  }
  isPaused = false;
  appendLog("Resume signal sent by Telegram");

  if (!agentProcess) {
    const result = startAgent("read CHECKPOINT.md and continue from where you left off");
    bot.sendMessage(msg.chat.id, `▶️ Resuming...\n${result}`);
  } else {
    bot.sendMessage(msg.chat.id, "▶️ Pause removed. Agent continues.");
  }
});

bot.onText(/\/log/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  const log = readFile("AGENT_LOG.md", 20);
  bot.sendMessage(msg.chat.id, `*📋 Last 20 log lines:*\n\`\`\`\n${log.slice(0, 3000)}\n\`\`\``, {
    parse_mode: "Markdown",
  });
});

bot.onText(/\/blockers/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  const blockers = readFile("BLOCKERS.md");
  bot.sendMessage(msg.chat.id, `*🚧 Blockers:*\n\`\`\`\n${blockers.slice(0, 3000)}\n\`\`\``, {
    parse_mode: "Markdown",
  });
});

bot.onText(/\/report/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  const report = readFile("outputs/OUTPUT_REPORT.md");
  const url = readFile("outputs/LIVE_URL.txt");
  bot.sendMessage(
    msg.chat.id,
    `*📄 Final Report:*\n\`\`\`\n${report.slice(0, 3000)}\n\`\`\`\n\n🌐 Live URL: ${url}`,
    { parse_mode: "Markdown" }
  );
});

bot.onText(/\/deploy/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  bot.sendMessage(msg.chat.id, "🚀 Triggering deploy...");
  const result = startAgent(
    "run only Phase 4 (deploy): git commit, push to GitHub, deploy to Vercel, confirm live URL, write LIVE_URL.txt"
  );
  bot.sendMessage(msg.chat.id, result);
});

bot.onText(/\/restart/, (msg) => {
  if (!isAuthorized(msg.chat.id)) return;
  stopAgent();
  // Clear state files
  ["CHECKPOINT.md", "PLAN.md", "BLOCKERS.md", "PAUSE_SIGNAL.txt"].forEach((f) => {
    const fp = path.join(__dirname, f);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  });
  appendLog("Full restart triggered by Telegram");
  bot.sendMessage(msg.chat.id, "🔄 State cleared. Send /auto to start fresh.");
});

// Handle unknown commands
bot.on("message", (msg) => {
  if (!isAuthorized(msg.chat.id)) {
    bot.sendMessage(msg.chat.id, "⛔ Unauthorized.");
    return;
  }
  if (!msg.text?.startsWith("/")) {
    // Free text → send to agent as custom command
    const result = startAgent(msg.text);
    bot.sendMessage(msg.chat.id, `📤 Sent to agent: "${msg.text}"\n${result}`);
  }
});

console.log("🤖 Telegram Bot started. Waiting for commands...");
console.log(`✅ Authorized Chat ID: ${ALLOWED_CHAT_ID}`);
