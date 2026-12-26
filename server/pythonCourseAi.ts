import type express from 'express';
import type { AuthenticatedRequest } from './apiAuth';
import { generateContentSafe, hasApiKey } from './aiService';
import { takeAiQuota } from './squadChat';

export function registerPythonCourseAi(app: express.Express) {
  app.post('/api/ai/python-mentor', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const code = String(req.body?.code ?? '').slice(0, 6000);
    const taskPrompt = String(req.body?.taskPrompt ?? '').slice(0, 1500);
    const errorText = String(req.body?.errorText ?? '').slice(0, 800);
    const language = req.body?.language === 'ru' ? 'ru' : 'kk';

    if (!code.trim()) {
      return res.status(400).json({ error: language === 'ru' ? 'Код пуст.' : 'Код бос.' });
    }

    if (!hasApiKey()) {
      return res.json({ fallback: true });
    }

    try {
      const quota = await takeAiQuota(uid, 'python_mentor', 6, 120);
      if (!quota.ok) {
        return res.status(429).json({
          error:
            language === 'ru'
              ? 'Дневной лимит ИИ-ментора исчерпан. На тарифе Pro лимит увеличен до 120 запросов в день.'
              : 'Бүгінгі ЖИ-ментор лимиті бітті. Pro жазылымында күніне 120 сұраныс ашық.',
          limitReached: true,
        });
      }

      const sys =
        language === 'ru'
          ? 'Ты — дружелюбный Senior Python-ментор в UBT SQUAD. Дай краткую подсказку (2-4 предложения), объясни причину ошибки или направь к решению. Не пиши полный готовый ответ целиком, если ученик только учится.'
          : 'Сен UBT SQUAD платформасындағы мейірімді Python-менторсың. Қазақша қысқа (2-4 сөйлем) бағыт бер, қатенің себебін түсіндір, бірақ дайын кодты толық бере салма.';

      const userPrompt = [
        taskPrompt ? `Задание:\n${taskPrompt}` : '',
        `Код ученика:\n${code}`,
        errorText ? `Ошибка/вывод:\n${errorText}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await generateContentSafe({
        fast: true,
        contents: userPrompt,
        config: { systemInstruction: sys, temperature: 0.4, maxOutputTokens: 320 },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) return res.json({ fallback: true });
      res.json({ reply });
    } catch (err) {
      console.warn('[python-mentor] fallback:', err instanceof Error ? err.message : err);
      res.json({ fallback: true });
    }
  });
}
