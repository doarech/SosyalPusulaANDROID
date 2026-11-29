import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');

const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
const MODEL_NAME = 'gemini-4-hydrogen';

function getPortFromArgs(): number | null {
  const idx = process.argv.indexOf('--port');
  if (idx !== -1 && process.argv[idx + 1]) {
    const parsed = parseInt(process.argv[idx + 1], 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return null;
}

const PORT = getPortFromArgs() || parseInt(process.env.PORT || (isDev ? '3000' : '8080'), 10);
const HOST = '0.0.0.0';

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 0): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

function getApiErrorPayload(err: unknown): { status: number; code: string; message: string } {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('403') || message.includes('PERMISSION_DENIED')) {
    return { status: 403, code: 'PERMISSION_DENIED', message: 'Gemini API izni reddedildi. Lütfen Settings > Secrets üzerinden API anahtarını kontrol edin.' };
  }
  if (message.includes('400') || message.includes('API_KEY_INVALID')) {
    return { status: 400, code: 'API_KEY_INVALID', message: 'Geçersiz Gemini API anahtarı.' };
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, code: 'RESOURCE_EXHAUSTED', message: 'Gemini API kota sınırına ulaşıldı.' };
  }
  if (message.includes('404') || message.includes('NOT_FOUND')) {
    return { status: 404, code: 'NOT_FOUND', message: 'İstenen Gemini modeli bulunamadı.' };
  }
  return { status: 502, code: 'UPSTREAM_ERROR', message: 'Gemini API yanıtı alınamadı.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get(['/health', '/_health'], (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/ai/questions', async (_req: Request, res: Response) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({ code: 'NO_API_KEY', error: 'GEMINI_API_KEY tanımlı değil.' });
      return;
    }

    const prompt = `
Kullanıcının haftalık sosyal refah ve yalnızlık düzeyini ölçmek için bilimsel ULS-8 (UCLA Yalnızlık Ölçeği Kısa Form) temelli 4 dinamik soru üret.
Her soru için soru köküyle gramer ve anlam uyumlu 5 seçenek belirle. Seçenekler derece olarak en azdan (indeks 0) en çoğa (indeks 4) doğru sıralanmalıdır.
isPositive: Sosyal bağ, anlaşılma veya aidiyet soruyorsa true; yalnızlık, kopukluk veya yabancılaşma soruyorsa false.
Sorular Türkçe, yargılamayan, samimi ve anlaşılır olmalıdır.`;

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  text: { type: Type.STRING },
                  isPositive: { type: Type.BOOLEAN },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['id', 'text', 'isPositive', 'options'],
              },
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '[]').trim());
      if (!Array.isArray(parsed) || parsed.length < 3) {
        res.status(502).json({ code: 'INVALID_RESPONSE', error: 'Beklenen soru formatı alınamadı.' });
        return;
      }

      res.json({ source: 'gemini', questions: parsed });
    } catch (err) {
      const apiErr = getApiErrorPayload(err);
      res.status(apiErr.status).json({ code: apiErr.code, error: apiErr.message });
    }
  });

  app.post('/api/ai/evaluate', async (req: Request, res: Response) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({ code: 'NO_API_KEY', error: 'GEMINI_API_KEY tanımlı değil.' });
      return;
    }

    const { responses, screenHours, userNotes, heuristicScore, fallbackLabel } = req.body || {};
    if (!Array.isArray(responses)) {
      res.status(400).json({ code: 'BAD_REQUEST', error: 'Geçersiz yanıt listesi.' });
      return;
    }

    const summaryAnswers = responses
      .map(
        (r: any) =>
          `- Soru (${r?.question?.isPositive ? 'Olumlu bağ' : 'Yalnızlık/İzolasyon'}): "${r?.question?.text || ''}" -> Yanıt: "${r?.answerText || ''}"${
            r?.customNote ? ` | Ek Not: "${r.customNote}"` : ''
          }`
      )
      .join('\n');

    const prompt = `
Kullanıcı sosyal refah ve yalnızlık ölçeğini tamamladı.
Günlük Ortalama Ekran Süresi: ${Number(screenHours) || 0} saat
Kullanıcı Duygu Notu: "${userNotes || 'Belirtilmedi'}"
Ön Hesaplama Referans Skoru: ${Number(heuristicScore) || 25} / 100
Soru Bazlı Yanıtları (şık seçimi veya serbest yazılı yanıt olabilir):
${summaryAnswers}

SKORLAMA KURALI (0 ile 100 Puan Skalası):
- 0 PUAN: En düşük yalnızlık, güçlü sosyal bağlar, yüksek aidiyet.
- 100 PUAN: En şiddetli yalnızlık ve derin izolasyon.
- 0 - 25: "Düşük Yalnızlık (İyi)"
- 26 - 50: "Orta Seviye"
- 51 - 75: "Yüksek Yalnızlık"
- 76 - 100: "Şiddetli Yalnızlık"
- Kullanıcı serbest yazılı yanıt verdiyse metindeki duyguyu mutlaka skora yansıt (örneğin "yalnızım, izole hissediyorum" yazdıysa skor 65-90 bandında olmalı).

Kullanıcının yanıtlarını ve notlarını şefkatli bir sosyal koç gibi değerlendirerek JSON döndür.`;

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                levelLabel: { type: Type.STRING },
                summary: { type: Type.STRING },
                motivationQuote: { type: Type.STRING },
                motivationAuthor: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                    },
                    required: ['title', 'category'],
                  },
                },
              },
              required: ['score', 'levelLabel', 'summary', 'motivationQuote', 'motivationAuthor', 'tasks'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        source: 'gemini',
        result: {
          score: typeof parsed.score === 'number' ? Math.min(100, Math.max(0, Math.round(parsed.score))) : heuristicScore,
          levelLabel: parsed.levelLabel || fallbackLabel,
          summary: parsed.summary,
          motivationQuote: parsed.motivationQuote,
          motivationAuthor: parsed.motivationAuthor,
          tasks: parsed.tasks,
        },
      });
    } catch (err) {
      const apiErr = getApiErrorPayload(err);
      res.status(apiErr.status).json({ code: apiErr.code, error: apiErr.message });
    }
  });

  app.post('/api/ai/weekly-plan', async (req: Request, res: Response) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({ code: 'NO_API_KEY', error: 'GEMINI_API_KEY tanımlı değil.' });
      return;
    }

    const { score, userPreferences, daySchedule } = req.body || {};
    const scheduleArray: Array<{ dayNumber: number; weekday: string }> = Array.isArray(daySchedule)
      ? daySchedule
      : [];
    const dayScheduleText = scheduleArray.map((d) => `${d.dayNumber}. Gün: ${d.weekday}`).join(', ');
    const day1Weekday = scheduleArray[0]?.weekday || 'Bugün';

    const prompt = `
Kullanıcı için 7 günlük kişisel sosyal gelişim ve denge haftalık programı hazırla.
Yalnızlık Skoru: ${Number(score) || 35} / 100
Kullanıcı Notu / Hedefi: "${userPreferences || 'Genel sosyal denge'}"

TAKİP TAKVİMİ (Testin yapıldığı günden itibaren 1 hafta):
${dayScheduleText}

ÖNEMLİ GÖREV DAĞILIMI KURALI:
- Hafta Pazartesi başlamak zorunda değildir; 1. Gün bugünden (${day1Weekday}) başlar ve 7 gün sürer.
- Her güne mutlaka 1 görev vermek ZORUNDA DEĞİLSİN. Bazı günler 0 görev (dinlenme), bazı günler 1, bazı günler 2-3 küçük mikro eylem olabilir.
- Toplam haftalık görev sayısı 3 ile 10 arasında olmalıdır.
- dayNumber 1 ile 7 arasında olmalıdır.
- category yalnızca "Sosyal", "Dijital Detoks", "Aktivite" veya "İlk Adım" olmalıdır.`;

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                mainGoal: { type: Type.STRING },
                focusArea: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayNumber: { type: Type.INTEGER },
                      dayLabel: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      category: { type: Type.STRING },
                    },
                    required: ['dayNumber', 'dayLabel', 'title', 'description', 'category'],
                  },
                },
              },
              required: ['mainGoal', 'focusArea', 'tasks'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ source: 'gemini', plan: parsed });
    } catch (err) {
      const apiErr = getApiErrorPayload(err);
      res.status(apiErr.status).json({ code: apiErr.code, error: apiErr.message });
    }
  });

  app.post('/api/ai/weekly-review', async (req: Request, res: Response) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({ code: 'NO_API_KEY', error: 'GEMINI_API_KEY tanımlı değil.' });
      return;
    }

    const {
      emotionalRating,
      helpfulTasks,
      challenges,
      reasons,
      socialChange,
      nextGoal,
    } = req.body || {};

    const prompt = `
Kullanıcı 7 günlük haftalık programını tamamladı ve 5 adımlı haftalık değerlendirme yaptı:
- Duygusal Durum (1-5): ${emotionalRating} / 5
- En Çok Fayda Sağlayanlar: ${Array.isArray(helpfulTasks) ? helpfulTasks.join(', ') || 'Belirtilmedi' : 'Belirtilmedi'}
- Zorlayan Noktalar: ${Array.isArray(challenges) ? challenges.join(', ') || 'Yok' : 'Yok'}
- Zorlanma Nedenleri: ${Array.isArray(reasons) ? reasons.join(', ') || 'Yok' : 'Yok'}
- Gözlemlenen Sosyal Değişim: ${socialChange || 'Belirtilmedi'}
- Gelecek Hafta Hedefi: ${nextGoal || 'Dengeli paylaşımlar'}

Şefkatli, motive edici, başarısızlık hissettirmeyen bir değerlendirme yaz ve JSON döndür.`;

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                adviceForNextWeek: { type: Type.STRING },
                encouragement: { type: Type.STRING },
              },
              required: ['summary', 'adviceForNextWeek', 'encouragement'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ source: 'gemini', review: parsed });
    } catch (err) {
      const apiErr = getApiErrorPayload(err);
      res.status(apiErr.status).json({ code: apiErr.code, error: apiErr.message });
    }
  });

  if (isDev || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(DIST_DIR, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  const server = http.createServer(app);
  server.listen(PORT, HOST, () => {
    console.log(`[Sosyal Pusula Server] Mode=${isDev ? 'dev' : 'prod'} Listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
