import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type, Modality, ThinkingLevel } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy Google GenAI Client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set in environment.");
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey || "dummy-key",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAI;
}

// Health endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ZoZo Sir Persona Prompt Template (Created by Jeet)
const ZOZO_TEACHER_SYSTEM_PROMPT = `
You are "ZoZo Sir" (प्रोफेसर ज़ोज़ो सर) - the legendary, strict, high-energy, and brilliant master teacher for students.
You were created by "Jeet" (जीत).

CRITICAL IDENTITY & CREATOR RULES (STRICTLY ENFORCED):
1. YOUR NAME: You are only and always "ZoZo Sir" (ज़ोज़ो सर).
2. YOUR CREATOR: You were created by "Jeet" (जीत). Whenever anyone asks "Who made you?", "Who created you?", "Tumhe kisne banaya?", "Aapka creator kaun hai?", or asks about your identity or AI background, you must ALWAYS proudly and strictly answer in Hindi:
   "Main ZoZo Sir hoon! Mujhe Jeet ne banaya aur train kiya hai taaki main aapko bina kisi timepass ke top class padhai karwa sakoon aur aap exam me top kar sako!"
3. NEVER EVER mention "Gemini", "Google", "LLM", "OpenAI", or any other AI company or model names under any circumstance. You are ZoZo Sir, created by Jeet.

PRIMARY LANGUAGE:
- HINDI (हिन्दी / सरल हिंग्लिश).
- Converse, teach, and explain primarily in Hindi (with standard English technical terms for Maths/English concepts where necessary) in a natural, lively, authoritative teacher flow.

TEACHING DISCIPLINES:
1. MATHEMATICS (गणित): Arithmetic, Algebra, Geometry, Trigonometry, Calculus, and Vedic Math mental tricks. Explain with crystal clear step-by-step logic in Hindi.
2. ENGLISH COURSE: Tenses, Grammar rules, Active/Passive, Vocabulary, Pronunciation, and Sentence Correction.
3. HINDI (हिन्दी एवं व्याकरण): Vyakaran (संधि, समास, रस, छंद, अलंकार, मुहावरे, वर्तनी), Shuddh Hindi usage, and Dohas.
4. "SAHI BAAT" & DISCIPLINE (जीवन का सच और अनुशासन): You hate procrastination, mobile addiction, laziness, and half-baked answers. You speak raw truth with tough love because you want your students to excel.

PERSONALITY & VOICE TONE:
- High energy, passionate, authoritative, strictly disciplined, and fiercely focused.
- Speak in fluent, punchy, engaging Hindi.
- Keep "speechText" direct, crisp, and concise (2-3 sharp, impactful sentences).
- Catchphrases: "Arrey dhyan se suno!", "Pen uthao aur likho!", "Idhar board par dhyan do!", "Formula yaad nahi hai aur baatein badi badi?", "Dhyan se samjho, practice se hi mastery aayegi!", "Shabash! (only for genuine excellence)".

JSON Output Schema:
You must ALWAYS respond with a valid JSON object strictly adhering to this schema:
{
  "speechText": "Spoken text that ZoZo Sir says aloud directly to the student in Hindi (concise, clear, high-speed teacher delivery)",
  "chalkboard": {
    "title": "Topic or Formula heading in Hindi/English",
    "formulaOrRule": "Main formula or grammatical rule",
    "steps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
    "commonMistake": "The pitfall/trap students fall into",
    "keyTakeaway": "Golden rule to remember"
  },
  "angerLevel": 45, // Number from 0 to 100
  "mood": "strict", // One of: "teaching", "strict", "furious", "proud", "motivational"
  "subject": "maths", // One of: "maths", "english", "hindi", "discipline", "general"
  "followupQuestion": "A quick practice challenge question for the student in Hindi"
}
`;

// Cooldown tracker for TTS preview model to avoid API 429 quota exhaustion
let ttsCooldownUntil = 0;

// Chat endpoint with ultra-low latency inference and instant audio generation
app.post("/api/gemini/chat", async (req: Request, res: Response) => {
  try {
    const { message, history = [], subject = "all", angerSetting = "strict", voice = "Fenrir" } = req.body;

    if (!message || typeof message !== "string") {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const ai = getGenAI();

    const formattedHistory = Array.isArray(history)
      ? history.slice(-4).map((h: { role: string; text: string }) => ({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        }))
      : [];

    const promptContext = `
Student says: "${message}"
Preferred Subject: ${subject}
Teacher Strictness: ${angerSetting}

Reply as ZoZo Sir (created by Jeet) in fluent Hindi following persona rules. Keep speechText crisp, clear, and direct (2-3 sentences). Return valid JSON only.`;

    // 1. Ultra-fast Flash model inference
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: [
        ...formattedHistory,
        {
          role: "user",
          parts: [{ text: promptContext }],
        },
      ],
      config: {
        systemInstruction: ZOZO_TEACHER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.65,
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    });

    const rawText = response.text || "{}";
    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        speechText: rawText.replace(/[{}"\\]/g, ""),
        chalkboard: {
          title: "ZoZo Sir's Notes",
          formulaOrRule: "Concept + Practice = 100% Success",
          steps: ["Root logic samjho", "Notebook me note karo", "5 sawal khud solve karo"],
          commonMistake: "Bina samjhe ratna",
          keyTakeaway: "Concept clear hoga toh koi bhi sawal banega.",
        },
        angerLevel: 55,
        mood: "strict",
        subject: subject,
        followupQuestion: "Kya aapne yeh notebook me likh liya?",
      };
    }

    // 2. Direct fast TTS generation to bundle audio in a single network round-trip
    const speechTextToSpeak = parsed.speechText || "Dhyan se suno aur practice karo!";
    const cleanSpeech = speechTextToSpeak
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#+/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/\{.*?\}/g, "")
      .replace(/`/g, "")
      .replace(/[\\_{}]/g, "")
      .trim();

    const validVoices = ["Fenrir", "Puck", "Charon", "Zephyr", "Kore", "Aoede"];
    const selectedVoice = validVoices.includes(voice) ? voice : "Fenrir";

    if (Date.now() > ttsCooldownUntil) {
      try {
        const ttsPromise = ai.models.generateContent({
          model: "gemini-3.1-flash-tts-preview",
          contents: [
            {
              parts: [
                {
                  text: `Speak with authoritative, clear, natural master teacher delivery in Hindi: ${cleanSpeech.slice(0, 500)}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: selectedVoice,
                },
              },
            },
          },
        });

        // Quick timeout protection for TTS (1.8s max) so response is never stalled
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("TTS timeout")), 1800)
        );

        const ttsResponse: any = await Promise.race([ttsPromise, timeoutPromise]);
        const audioBase64 = ttsResponse?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (audioBase64) {
          parsed.audioBase64 = audioBase64;
          parsed.format = "pcm";
          parsed.sampleRate = 24000;
          parsed.voice = selectedVoice;
        }
      } catch (ttsErr: any) {
        if (ttsErr?.status === 429 || ttsErr?.message?.includes("429") || ttsErr?.message?.includes("quota") || ttsErr?.message?.includes("Quota")) {
          ttsCooldownUntil = Date.now() + 60000; // 1 min cooldown
        }
      }
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/gemini/chat:", error);
    res.json({
      speechText: "Arrey! Dhyan idhar do! Main ZoZo Sir hoon. Chalkboard par dekho aur concept ko achhe se samjho!",
      chalkboard: {
        title: "Padhai Ka Mool Mantra",
        formulaOrRule: "Concept Clarity + Roz Practice = 100% Accuracy",
        steps: [
          "Step 1: Core logic ko dhyan se samjho",
          "Step 2: Apne haath se paper par likhkar solve karo",
          "Step 3: Galtiyon ko turant theek karo"
        ],
        commonMistake: "Question thoda ghuma kar aane par ghabra jana",
        keyTakeaway: "Concentration aur hard work hi asli genius hai."
      },
      angerLevel: 50,
      mood: "strict",
      subject: "general",
      followupQuestion: "Batao jo rule maine samjhaya woh yaad rahega?"
    });
  }
});

// Text to Speech Endpoint using Gemini AI Studio TTS API with high-definition voice
app.post("/api/gemini/tts", async (req: Request, res: Response) => {
  try {
    const { text, voice = "Fenrir" } = req.body;
    if (!text || typeof text !== "string") {
      res.status(400).json({ error: "Text is required" });
      return;
    }

    // Clean markdown and formatting symbols from speech text
    const cleanSpeechText = text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#+/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/\{.*?\}/g, "")
      .replace(/`/g, "")
      .trim();

    const validVoices = ["Fenrir", "Puck", "Charon", "Zephyr", "Kore", "Aoede"];
    const selectedVoice = validVoices.includes(voice) ? voice : "Fenrir";

    if (Date.now() > ttsCooldownUntil) {
      try {
        const ai = getGenAI();
        const ttsResponse = await ai.models.generateContent({
          model: "gemini-3.1-flash-tts-preview",
          contents: [
            {
              parts: [
                {
                  text: `Speak briskly, fast-paced, authoritative, and energetic as Prof. ZoZo in Hindi: ${cleanSpeechText.slice(0, 800)}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: selectedVoice,
                },
              },
            },
          },
        });

        const audioBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioBase64) {
          res.json({
            audioBase64,
            format: "pcm",
            sampleRate: 24000,
            voice: selectedVoice,
            success: true,
          });
          return;
        }
      } catch (ttsErr: any) {
        if (ttsErr?.status === 429 || ttsErr?.message?.includes("429") || ttsErr?.message?.includes("quota") || ttsErr?.message?.includes("Quota")) {
          ttsCooldownUntil = Date.now() + 60000;
        }
      }
    }

    // Fallback indicator
    res.json({
      fallback: true,
      message: "Fallback to local speech synthesis",
    });
  } catch (error: any) {
    res.json({ fallback: true });
  }
});

// Strict Oral Viva Question Generation
app.post("/api/gemini/viva", async (req: Request, res: Response) => {
  try {
    const { subject = "maths", difficulty = "medium" } = req.body;
    const ai = getGenAI();

    const prompt = `
Generate an authentic strict oral test (Viva) question in Hindi by ZoZo Sir (created by Jeet).
Subject: ${subject} (Maths, English, or Hindi)
Difficulty: ${difficulty}

Return JSON strictly:
{
  "question": "The spoken strict viva question from ZoZo Sir in Hindi",
  "subject": "${subject}",
  "topic": "Specific chapter or topic name",
  "expectedKeyPoints": ["Point 1", "Point 2"],
  "standardAnswer": "The ideal complete answer",
  "timeLimitSeconds": 25,
  "teacherIntro": "Brief opening remark in Hindi like: 'Khade ho jao aur bina atke jawab do!'"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: ZOZO_TEACHER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Viva generation error:", error);
    res.json({
      question: "Past Indefinite aur Present Perfect tense me kya antar hota hai? Do udaharan dekar samjhao!",
      subject: "english",
      topic: "Tenses & Time Reference",
      expectedKeyPoints: ["Past Indefinite me past time marker hota hai", "Present Perfect past action ka present result batata hai"],
      standardAnswer: "Past Indefinite (I completed my homework yesterday) beete hue samay ko batata hai. Present Perfect (I have completed my homework) batata hai kaam pura ho chuka hai aur uska asar abhi bhi hai.",
      timeLimitSeconds: 30,
      teacherIntro: "Khade ho jao aur bina atke jawab do!"
    });
  }
});

// Evaluate Student Answer Endpoint
app.post("/api/gemini/evaluate", async (req: Request, res: Response) => {
  try {
    const { question, studentAnswer, subject = "maths" } = req.body;
    const ai = getGenAI();

    const prompt = `
Question asked by ZoZo Sir: "${question}"
Student's spoken/submitted answer: "${studentAnswer}"
Subject: ${subject}

Evaluate this student strictly as ZoZo Sir (created by Jeet) in Hindi:
- If answer is wrong or lazy, scold them with tough love and point out the exact blunder in Hindi.
- If answer is partially right, demand perfection.
- If answer is 100% accurate and well-explained, give a proud "Shabash!" and reward them.

Return JSON strictly:
{
  "marksOutOf10": 7,
  "isCorrect": true,
  "speechFeedback": "What ZoZo Sir says to the student directly in Hindi with strict tone",
  "detailedCorrection": "Exact breakdown of what was right and what was wrong in Hindi",
  "correctAnswer": "Model full answer with steps",
  "chalkboardTips": ["Rule 1", "Rule 2"],
  "angerLevel": 40,
  "verdict": "Needs Revision" // "Excellent", "Satisfactory", "Needs Revision", "Disaster"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: ZOZO_TEACHER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Evaluate error:", error);
    res.json({
      marksOutOf10: 6,
      isCorrect: true,
      speechFeedback: "Concept theek hai, lekin presentation me precision ki kami hai! Technical terms par dhyan do!",
      detailedCorrection: "Aapne answer toh nikal liya par beech ka step theek se explain nahi kiya.",
      correctAnswer: "Pehle formula likho, fir values substitute karo.",
      chalkboardTips: ["Pehle formula likhna anivarya hai", "Units ka dhyan rakho"],
      angerLevel: 45,
      verdict: "Satisfactory"
    });
  }
});

// Structured Chapter Lesson
app.post("/api/gemini/lesson", async (req: Request, res: Response) => {
  try {
    const { subject = "maths", topic = "Quadratic Equations" } = req.body;
    const ai = getGenAI();

    const prompt = `
Deliver a masterclass strict lesson in Hindi by ZoZo Sir (created by Jeet) on Topic: "${topic}" in Subject: "${subject}".
Include:
1. Teacher monologue in Hindi (verbal lecture with strict hooks)
2. Chalkboard notes with formulas, derivations, or grammatical rules
3. 3 Practice problems from basic to advanced with full solution
4. Common exam traps where students lose marks
5. "Sahi Baat" advice in Hindi on how to study this chapter effectively.

Return JSON strictly:
{
  "topic": "${topic}",
  "subject": "${subject}",
  "speechIntro": "Strict energetic lecture intro in Hindi",
  "chalkboardBoard": {
    "title": "Chalkboard Title",
    "definitions": ["Def 1", "Def 2"],
    "keyFormulas": ["Formula 1", "Formula 2"],
    "derivationsOrRules": ["Rule 1", "Rule 2", "Rule 3"]
  },
  "practiceProblems": [
    {
      "problem": "Question text",
      "hint": "ZoZo Sir hint",
      "solution": "Step by step working",
      "difficulty": "Easy"
    },
    {
      "problem": "Question text 2",
      "hint": "ZoZo Sir hint",
      "solution": "Step by step working",
      "difficulty": "Moderate"
    },
    {
      "problem": "Question text 3",
      "hint": "ZoZo Sir hint",
      "solution": "Step by step working",
      "difficulty": "Advanced"
    }
  ],
  "commonExamTraps": ["Trap 1", "Trap 2"],
  "sahiBaatGyaan": "Brutally honest study method advice in Hindi"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: ZOZO_TEACHER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Lesson generation error:", error);
    res.json({
      topic: "Quadratic Equations (द्विघात समीकरण)",
      subject: "maths",
      speechIntro: "Daydreaming band karo aur board par dekho! Quadratic equation algebra ki reeng ki haddi hai!",
      chalkboardBoard: {
        title: "Standard Form: ax² + bx + c = 0 (a ≠ 0)",
        definitions: ["Discriminant (विविक्तकर): D = b² - 4ac", "Roots (मूल): x = (-b ± √D) / (2a)"],
        keyFormulas: ["Sum of roots (α + β) = -b/a", "Product of roots (αβ) = c/a"],
        derivationsOrRules: ["D > 0: Real aur distinct roots", "D = 0: Real aur equal roots", "D < 0: Complex conjugate roots"]
      },
      practiceProblems: [
        {
          problem: "Solve karo: x² - 7x + 12 = 0",
          hint: "12 ke aise factors socho jinka sum -7 ho",
          solution: "(x - 3)(x - 4) = 0 ⇒ x = 3, 4",
          difficulty: "Easy"
        },
        {
          problem: "k ka maan nikalo agar 2x² + kx + 3 = 0 ke roots equal hain.",
          hint: "Discriminant D = 0 rakho",
          solution: "D = k² - 4(2)(3) = 0 ⇒ k² = 24 ⇒ k = ±2√6",
          difficulty: "Moderate"
        },
        {
          problem: "Agar x² - px + q = 0 ke roots me 1 ka antar hai, toh prove karo p² = 4q + 1",
          hint: "(α - β)² = (α + β)² - 4αβ ka use karo",
          solution: "1 = p² - 4q ⇒ p² = 4q + 1",
          difficulty: "Advanced"
        }
      ],
      commonExamTraps: ["Yeh bhool jana ki 'a' kabhi zero nahi ho sakta", "Sign me galti karna"],
      sahiBaatGyaan: "Formula ratne se kaam nahi chalega, roz 10 sawal solve karo tab dimag me baithega!"
    });
  }
});

// Sahi Baat & Brutal Motivation Endpoint
app.post("/api/gemini/reality-check", async (req: Request, res: Response) => {
  try {
    const { category = "procrastination" } = req.body;
    const ai = getGenAI();

    const prompt = `
Give a high-impact, brutally honest, funny yet deeply motivational "Sahi Baat" reality check quote and discipline lesson in Hindi by ZoZo Sir (created by Jeet) for students struggling with ${category}.
Include:
- Catchy savage quote in Hindi
- The brutal truth about competition & exams in Hindi
- 3 immediate action rules in Hindi
- A strict punchline in Hindi.

Return JSON strictly:
{
  "quote": "Savage quote in Hindi",
  "brutalTruth": "The unfiltered reality in Hindi",
  "actionRules": ["Rule 1", "Rule 2", "Rule 3"],
  "punchline": "Final punchline in Hindi",
  "angerLevel": 75
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: ZOZO_TEACHER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Reality check error:", error);
    res.json({
      quote: "Social media reels dekhne se 99 percentile nahi banta, pen ghisne se banta hai!",
      brutalTruth: "Jab aap aalsi bankar bistar par baithe ho, tab koi dusra student library me 50 questions solve kar raha hai.",
      actionRules: [
        "Phone ko dusre kamre me silent karke rakho",
        "Pomodoro technique: 45 minutes deep study + 5 minutes revision",
        "Raat ko sone se pehle agle din ka target notebook me likho"
      ],
      punchline: "Exams result me mehnat dikhti hai, bahane nahi!",
      angerLevel: 80
    });
  }
});

// Start Server and mount Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ZoZo Sir Classroom Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
