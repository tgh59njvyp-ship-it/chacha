import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Server-side Gemini AI setup
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "Chacha Prompt Vault" });
});

// Gemini AI Generator Endpoint
app.post("/api/gemini/generate-prompt", async (req, res) => {
  try {
    const { idea, genre, tone, targetRole } = req.body;
    if (!idea) {
      return res.status(400).json({ error: "Character idea is required" });
    }

    const ai = getGenAI();

    const systemInstruction = `あなたはチャチャ（旧アニロール Aniroll）のAIキャラクタープロンプト専門のAIプロンプターです。
ユーザーの要望（アイデア、ジャンル、口調、役割）に合わせて、チャチャ（旧アニロール）形式で最も完成度の高いAIロールプレイ用キャラクター設定プロンプトをJSON形式で生成してください。

チャチャ（アニロール）プロンプトで重要な要素:
1. title: キャラクター名またはプロンプトタイトル (例: 「ツンデレ幼馴染・アリス」)
2. summary: 一言概要 (例: 「素直になれない学園のアイドル。本当は主人公のことが大好き」)
3. category: カテゴリ (「キャラクター設定」「会話セリフ」「ロールプレイ」「画像生成」「システムルール」から選択)
4. tags: 関連タグの配列 (例: ["ツンデレ", "学園", "幼馴染", "ツインテール"])
5. firstPerson: 一人称 (例: 「私」「ボク」「俺」)
6. secondPerson: 二人称 (例: 「あなた」「君」「〇〇先輩」)
7. tone: 口調・語尾の特徴 (例: 「〜よ」「〜じゃない！」「別になんでもないし…！」)
8. personality: 性格・特徴の詳細記述
9. appearance: 外見・服装・雰囲気
10. dialogueExamples: 会話例・セリフ例（喜怒哀楽や初対面時のセリフ）
11. content: チャチャ（アニロール）で使用する完成版プロンプト全文。[Character("...")] 形式やMarkdown見出し形式などを駆使した高品質なシステムプロンプト。
12. imagePrompt: 画像生成用プロンプト (英語タグまたは日本語イメージ記述, 例: "1girl, twin tails, school uniform, tsundere, blushing, anime style")

出力は必ず指定されたJSON構造のみにしてください。`;

    const prompt = `アイデア: ${idea}
ジャンル: ${genre || '指定なし'}
口調・雰囲気: ${tone || '指定なし'}
役割・関係性: ${targetRole || '指定なし'}

以上の条件で、チャチャ（旧アニロール）でそのまま使えるAIキャラクタープロンプトを生成してください。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);
    res.json({ success: true, prompt: data });
  } catch (error: any) {
    console.error("Gemini Generate Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate prompt" });
  }
});

// Gemini AI Refine / Optimize Endpoint
app.post("/api/gemini/refine-prompt", async (req, res) => {
  try {
    const { promptText, instruction } = req.body;
    if (!promptText) {
      return res.status(400).json({ error: "Prompt text is required" });
    }

    const ai = getGenAI();

    const systemInstruction = `あなたはチャチャ（旧アニロール）用プロンプトの専門校正・AI最適化アシスタントです。
入力されたプロンプトを、ユーザーの指示（例: 「アニロールタグ形式に変換」「口調を強調」「セリフ例を増やす」「文字数を圧縮」「英語プロンプト化」など）に従って改善・改訂してください。

レスポンスは以下のJSONで返してください:
{
  "refinedContent": "改訂後のプロンプト全文",
  "explanation": "主な変更点と改善理由の要約",
  "suggestedTags": ["追加タグ1", "追加タグ2"]
}`;

    const userMessage = `【現在のプロンプト】
${promptText}

【改善指示】
${instruction || 'チャチャ（旧アニロール）に最適なフォーマットに整理し、AIがキャラクター崩れしにくい構造に補強してください。'}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ success: true, result: data });
  } catch (error: any) {
    console.error("Gemini Refine Error:", error);
    res.status(500).json({ error: error.message || "Failed to refine prompt" });
  }
});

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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
