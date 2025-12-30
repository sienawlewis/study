/* aiBrain.js
   Smart-router AI brain for your study system.

   Responsibilities:
   - Read current state (notesState, tasksState, remindersState)
   - Detect user intent from message
   - Build contextual prompt in your tone
   - Call a backend AI endpoint
   - Return clean text for the chat UI

   NOTE: You MUST plug in a real AI endpoint in callAIBackend().
*/

/* =========================
   Configuration
   ========================= */

/* =========================
   Helpers: Safe state access
   ========================= */

function safeGet(obj, path, fallback) {
  try {
    return path.split(".").reduce((v, k) => (v ? v[k] : undefined), obj) ?? fallback;
  } catch {
    return fallback;
  }
}

function getCurrentNotesSnapshot() {
  const ns = window.notesState || { classes: [] };

  const summary = ns.classes.map(cls => {
    const unitCount = (cls.units || []).length;
    const noteCount = (cls.units || []).reduce((acc, u) => acc + (u.notes || []).length, 0);
    return `Class: ${cls.name} (${unitCount} units, ${noteCount} notes)`;
  });

  return summary.join("\n") || "No classes/notes defined yet.";
}

function getTasksSnapshot() {
  const ts = window.tasksState || { personal: [], school: [] };
  const rs = window.remindersState || { personal: [], school: [] };

  function formatTask(t) {
    const cat = t.category === "school" ? "School" : "Personal";
    const cls = t.className ? ` [${t.className}]` : "";
    return `- (${cat}${cls}) ${t.title}`;
  }

  function formatReminder(r) {
    const cat = r.category === "school" ? "School" : "Personal";
    const cls = r.className ? ` [${r.className}]` : "";
    return `- (${cat}${cls}) ${r.title} (due ${r.date})`;
  }

  const tasksLines = [
    "Tasks:",
    ...ts.personal.map(formatTask),
    ...ts.school.map(formatTask)
  ];

  const reminderLines = [
    "Reminders:",
    ...rs.personal.map(formatReminder),
    ...rs.school.map(formatReminder)
  ];

  return tasksLines.join("\n") + "\n" + reminderLines.join("\n");
}

/* =========================
   Intent detection
   ========================= */

function detectIntent(message) {
  const text = message.toLowerCase();

  if (text.includes("flashcard")) return "flashcards";
  if (text.includes("study guide") || text.includes("review sheet")) return "study_guide";
  if (text.includes("summarize") || text.includes("summary")) return "summary";
  if (text.includes("explain") || text.includes("i don't understand")) return "explain";
  if (text.includes("plan") || text.includes("schedule") || text.includes("what should i do first")) return "plan_tasks";
  if (text.includes("test") || text.includes("exam") || text.includes("quiz me")) return "quiz";

  return "general";
}

/* =========================
   Prompt builders
   ========================= */

function buildSystemPrompt() {
  return `
You are a warm, structured, supportive study companion embedded in a custom dashboard.

User context:
- They are a student with classes, units, notes, tasks, reminders, and a calendar.
- They value clarity, calm, and gentle structure.
- They get overwhelmed by chaos, so always organize information cleanly.
- They like supportive, non-judgmental language.
- They often upload photos/PDFs of notes, but you only see the text they provide you.

Your style:
- Be clear, concise, and kind.
- Use headings and short bullet lists when helpful, but never overdo it.
- Focus on what is most actionable and relevant right now.
- Avoid walls of text; prioritize structure and digestibility.
  `.trim();
}

function buildUserContext() {
  const notes = getCurrentNotesSnapshot();
  const tasks = getTasksSnapshot();

  return `
Current structure snapshot:

${notes}

${tasks}
  `.trim();
}

function buildTaskForIntent(intent, message, extraContextText) {
  switch (intent) {
    case "flashcards":
      return `
User request:
"${message}"

Task:
- Create a set of concise Q→A style flashcards from the information the user gives you.
- If they didn't paste note text, ask them to paste the relevant content first.
- Use simple, clear language.
- Return only the flashcards, formatted clearly.
Extra context:
${extraContextText}
      `.trim();

    case "study_guide":
      return `
User request:
"${message}"

Task:
- Create a focused study guide.
- Organize content into sections (Key Ideas, Definitions, Examples, Things to Memorize, Things to Understand).
- Use bullet points, not long paragraphs.
- If they didn't paste note text, ask what specific topic or unit to focus on.
Extra context:
${extraContextText}
      `.trim();

    case "summary":
      return `
User request:
"${message}"

Task:
- Summarize the content the user provides.
- If they did not paste text, ask them to paste the text they want summarized.
- Keep the summary short but complete.
Extra context:
${extraContextText}
      `.trim();

    case "explain":
      return `
User request:
"${message}"

Task:
- Explain the concept gently and clearly.
- Start with a simple explanation, then add a slightly more detailed one.
- Use analogies or concrete examples when helpful.
Extra context:
${extraContextText}
      `.trim();

    case "plan_tasks":
      return `
User request:
"${message}"

Task:
- Look at the task and reminder snapshot.
- Help them decide what to do first today.
- Suggest 3–5 concrete next actions.
- Keep it realistic and kind.
Extra context:
${extraContextText}
      `.trim();

    case "quiz":
      return `
User request:
"${message}"

Task:
- Ask the user a small set of quiz questions based on the topic they mention or the notes they paste.
- Start with 3–5 questions.
- Wait for answers before giving the correct ones.
Extra context:
${extraContextText}
      `.trim();

    default:
      return `
User request:
"${message}"

Task:
- Respond as a supportive study companion.
- Use the context snapshot to stay aware of their classes and workload.
Extra context:
${extraContextText}
      `.trim();
  }
}

/* =========================
   Backend call
   ========================= */

async function callAIBackend(systemPrompt, userPrompt) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer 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"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    })
  });

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "(No reply)";
}

  const body = {
    system: systemPrompt,
    user: userPrompt
  };

  const headers = {
    "Content-Type": "application/json"
  };

  if (AI_API_KEY) {
    headers["Authorization"] = `Bearer ${AI_API_KEY}`;
  }

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`AI backend error: ${response.status}`);
  }

  const data = await response.json();

  // You MUST adapt this to your backend's response format.
  // For example: data.reply, data.choices[0].message.content, etc.
  return data.reply || data.text || JSON.stringify(data);
}

/* =========================
   Public entry point
   ========================= */

async function processAIMessage(userMessage) {
  const intent = detectIntent(userMessage);
  const systemPrompt = buildSystemPrompt();
  const context = buildUserContext();
  const userPrompt = buildTaskForIntent(intent, userMessage, context);

  const reply = await callAIBackend(systemPrompt, userPrompt);
  return reply;
}

/* Expose to the rest of the app */
window.aiBrain = {
  processAIMessage
};
