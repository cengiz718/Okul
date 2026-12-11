import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'OKULUM' });
  });

  // Server-side AI Tutor & Pedagogical Evaluation endpoint
  app.post('/api/tutor', async (req, res) => {
    try {
      const body = req.body as {
        mode?: string;
        ageGroup?: string;
        question?: string;
        statsSummary?: {
          totalAttempts: number;
          accuracyPct: number;
          avgWpm: number;
          weakAreas: string[];
          strongAreas: string[];
        };
      };

      const mode = body?.mode === 'analyze' ? 'analyze' : 'ask';
      const ageGroup = typeof body?.ageGroup === 'string' ? body.ageGroup.slice(0, 32) : '6-7';
      const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 600) : '';

      if (mode === 'ask' && !question) {
        res.status(400).json({ error: 'Lütfen bir soru yazın.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Yapay zekâ servisi şu an yapılandırılmamış. Çevrimdışı rehber aktif.',
          offlineFallback: true,
        });
        return;
      }

      const systemInstruction =
        'Sen OKULUM platformunun nazik, sabırlı ve pedagojik Türkçe öğretmenisin. ' +
        '3-7 yaş ve ilkokul öğrencileri ile ebeveynlerine yardımcı oluyorsun. ' +
        'Asla çocuğun kişisel bilgisini (soyadı, adres, okul, telefon) isteme. ' +
        'Asla tıbbi veya psikolojik tanı koyma. ' +
        'Cevapların sade, cesaretlendirici, kısa paragraflar halinde ve tamamen Türkçe olsun.';

      let prompt = '';
      if (mode === 'analyze' && body.statsSummary) {
        const s = body.statsSummary;
        if (!Number.isFinite(s.totalAttempts) || s.totalAttempts < 3) {
          res.status(400).json({
            error: 'Değerlendirme için en az 3 gerçek etkinlik tamamlanmalıdır.',
          });
          return;
        }
        prompt =
          `Yaş grubu: ${ageGroup}. Gerçek ölçülen veriler:\n` +
          `- Toplam tamamlanan etkinlik: ${Math.round(s.totalAttempts)}\n` +
          `- Genel doğruluk oranı: %${Math.round(s.accuracyPct)}\n` +
          `- Ortalama okuma hızı: ${Math.round(s.avgWpm)} kelime/dakika\n` +
          `- Güçlü alanlar: ${(s.strongAreas || []).slice(0, 5).join(', ') || 'Henüz belirgin değil'}\n` +
          `- Tekrar gereken alanlar: ${(s.weakAreas || []).slice(0, 5).join(', ') || 'Yok'}\n` +
          `Bu gerçek verilere dayanarak ebeveyn için 3 maddelik somut, uygulanabilir eğitim önerisi yaz.`;
      } else {
        prompt = `Öğrenci yaş grubu: ${ageGroup}. Öğrenci/veli sorusu: "${question}". Çocuğun yaşına uygun, anlaşılır ve öğretici bir yanıt ver.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = (response.text ?? '').trim();
      if (!answer) {
        res.status(502).json({ error: 'Yanıt üretilemedi, lütfen tekrar deneyin.' });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sunucu hatası';
      res.status(500).json({ error: message, offlineFallback: true });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build bulunamadı.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OKULUM server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
