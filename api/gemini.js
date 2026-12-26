import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { tier = 'lite', contents, config } = body;
    if (!contents) {
      return res.status(400).json({ error: 'Thiếu nội dung gửi cho Gemini.' });
    }

    const model =
      tier === 'pro'
        ? (process.env.GEMINI_PRO_MODEL || 'gemini-3.5-flash').trim()
        : (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    return res.status(200).json({ text: response.text || '' });
  } catch (err) {
    console.error('[api/gemini] Error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Lỗi khi gọi Gemini API.',
    });
  }
}
