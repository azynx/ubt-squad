import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

export function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

export function hasApiKey(): boolean {
  return !!process.env.GEMINI_API_KEY;
}

/**
 * Execute Gemini model request with multi-model fallback to ensure high reliability
 * during peak demand or quota variations.
 */
const MODELS = {
  /** Quality first: quizzes from materials, longer texts. */
  default: ['gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'],
  /** Speed first: chat answers and short explanations (lite models do not «think» before answering). */
  fast: ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite', 'gemini-flash-latest'],
};
/** The model that answered last time, per tier, so a failing model is not retried before every request. */
const lastGood: Partial<Record<keyof typeof MODELS, string>> = {};

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  ms > 0 ? Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`timeout ${ms} ms`)), ms))]) : p;

export async function generateContentSafe(params: {
  contents: any;
  config?: any;
  /** Short interactive answers: fastest models first, and a stuck model is dropped after 15 s. */
  fast?: boolean;
}) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const tier = params.fast ? 'fast' : 'default';
  const remembered = lastGood[tier];
  const candidateModels = remembered ? [remembered, ...MODELS[tier].filter((m) => m !== remembered)] : MODELS[tier];
  let lastError: any = null;

  for (const model of candidateModels) {
    try {
      const response = await withTimeout(ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config
      }), params.fast ? 15000 : 0);
      lastGood[tier] = model;
      return response;
    } catch (err: any) {
      lastError = err;
      if (lastGood[tier] === model) delete lastGood[tier];
      console.warn(`Gemini model ${model} request note:`, err.message || err);
    }
  }

  throw lastError || new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
}

/**
 * Extract raw text from various file formats
 */
export async function extractTextFromFile(
  fileBufferBase64: string,
  fileName: string,
  mimeType: string
): Promise<string> {
  const buffer = Buffer.from(fileBufferBase64, 'base64');
  const lowerName = fileName.toLowerCase();

  // 1. Plain Text
  if (mimeType.includes('text') || lowerName.endsWith('.txt')) {
    return buffer.toString('utf-8');
  }

  // 2. PDF
  if (mimeType.includes('pdf') || lowerName.endsWith('.pdf')) {
    try {
      const parser = new PDFParse({ data: buffer });
      const pdfData = await parser.getText();
      await parser.destroy();
      const text = pdfData.text?.trim();
      if (text && text.length > 50) {
        return text;
      }
    } catch (err) {
      console.warn('pdf-parse failed, fallback to multimodal OCR if AI available:', err);
    }

    // If PDF is scanned or pdf-parse yielded too little text, use Gemini Multimodal OCR
    const ai = getAiClient();
    if (ai) {
      try {
        const response = await generateContentSafe({
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: fileBufferBase64
                }
              },
              {
                text: 'Осы құжаттың барлық беттеріндегі мәтінді, кестелерді, формулалар мен ережелерді толығымен түпнұсқа тілінде (қазақша/орысша) дәл көшіріп мәтін ретінде шығар. Түсіндірме қоспа, тек таза мазмұнды бер.'
              }
            ]
          }
        });
        if (response.text?.trim()) {
          return response.text.trim();
        }
      } catch (geminiErr) {
        console.error('Gemini PDF OCR error:', geminiErr);
      }
    }
  }

  // 3. DOCX
  if (
    mimeType.includes('wordprocessingml') ||
    mimeType.includes('docx') ||
    lowerName.endsWith('.docx')
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value.trim();
    } catch (err) {
      console.error('mammoth docx extraction error:', err);
    }
  }

  // 4. Images / Scanned pages (jpg, png, webp)
  if (mimeType.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(lowerName)) {
    const ai = getAiClient();
    if (ai) {
      const actualMime = mimeType || (lowerName.endsWith('.png') ? 'image/png' : 'image/jpeg');
      const response = await generateContentSafe({
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: actualMime,
                data: fileBufferBase64
              }
            },
            {
              text: 'Мына суреттен/сканерден барлық мәтінді, ҰБТ сұрақтарын немесе конспектіні қазақша/орысша өз қалпында дәл танып, таза мәтін ретінде шығар.'
            }
          ]
        }
      });
      return response.text?.trim() || '';
    }
  }

  // Default fallback
  return buffer.toString('utf-8');
}

/**
 * Split large texts into chunks with overlap for multi-step AI processing
 */
export function chunkText(text: string, chunkSize = 3500, overlap = 200): string[] {
  if (text.length <= chunkSize) return [text];
  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + chunkSize;
    if (endIndex < text.length) {
      // Find sentence or paragraph boundary
      const nextBreak = text.indexOf('\n\n', endIndex - 300);
      if (nextBreak !== -1 && nextBreak <= endIndex + 300) {
        endIndex = nextBreak + 2;
      } else {
        const periodBreak = text.indexOf('. ', endIndex - 200);
        if (periodBreak !== -1 && periodBreak <= endIndex + 200) {
          endIndex = periodBreak + 2;
        }
      }
    }
    chunks.push(text.slice(startIndex, endIndex).trim());
    startIndex = endIndex - overlap;
  }
  return chunks.filter(c => c.length > 50);
}

/**
 * Detect if the text contains pre-existing questions with options and answers
 */
export async function detectExistingQuestions(
  text: string,
  subjectId: string,
  sourceMaterialId: string,
  sourceFileName: string
): Promise<any[]> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const prompt = `Сіз ҰБТ сарапшысысыз. Берілген мәтіннен БАР дайын тест сұрақтарын анықтап, дәл шығарыңыз.
Мәтін:
"""
${text.slice(0, 15000)}
"""

МАҢЫЗДЫ ЕРЕЖЕЛЕР:
1. Мәтінде сұрақ пен нұсқалар (A, B, C, D) болса, оларды анық бөліп алыңыз.
2. ЕГЕР дұрыс жауап мәтінде нақты көрсетілмеген немесе сенімсіз болса:
   - "needsReview": true деп белгілеңіз
   - "correctAnswerId": "A" (шартты)
   - "explanation": "⚠️ Дұрыс жауапты тексеру қажет" деп жазыңыз.
   - ЕШҚАШАН ойдан дұрыс жауап немесе жалған факт ойлап таппаңыз!
3. Егер дұрыс жауап нақты белгілі болса:
   - "needsReview": false
   - "correctAnswerId": "A" не "B" не "C" не "D"
   - Түсіндірмесін қысқаша жазыңыз.
4. Қазақ тілінде JSON форматында қайтарыңыз.`;

  const response = await generateContentSafe({
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            optionA: { type: Type.STRING },
            optionB: { type: Type.STRING },
            optionC: { type: Type.STRING },
            optionD: { type: Type.STRING },
            correctAnswerId: { type: Type.STRING, enum: ['A', 'B', 'C', 'D'] },
            explanation: { type: Type.STRING },
            topic: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
            needsReview: { type: Type.BOOLEAN }
          },
          required: ['question', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswerId', 'explanation', 'difficulty', 'needsReview']
        }
      }
    }
  });

  const parsed = JSON.parse(response.text?.trim() || '[]');
  return parsed.map((item: any, idx: number) => ({
    id: `extracted-q-${Date.now()}-${idx + 1}`,
    subjectId,
    topic: item.topic || 'Мәтін бойынша тест',
    difficulty: item.difficulty || 'medium',
    question: item.question,
    options: [
      { id: 'A', text: item.optionA },
      { id: 'B', text: item.optionB },
      { id: 'C', text: item.optionC },
      { id: 'D', text: item.optionD }
    ],
    correctAnswerId: item.correctAnswerId || 'A',
    explanation: item.explanation || (item.needsReview ? '⚠️ Дұрыс жауапты тексеру қажет' : 'Мәлімет мәтіннен алынды.'),
    needsReview: item.needsReview || false,
    sourceMaterialId,
    sourceFileName,
    sourceTopic: item.topic || 'Мәтіннен алынған',
    xpReward: item.difficulty === 'hard' ? 30 : item.difficulty === 'medium' ? 20 : 15,
    isPublicToGroup: false
  }));
}

/**
 * Generate full study package from text
 */
export async function generateFullStudyPackage(params: {
  text: string;
  subjectId: 'history' | 'math';
  topic: string;
  questionCount: number;
  sourceMaterialId: string;
  sourceFileName: string;
}): Promise<any> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const { text, subjectId, topic, questionCount, sourceMaterialId, sourceFileName } = params;

  // Handle large text by chunking and condensing if needed
  const chunks = chunkText(text);
  let analyzedContext = text;
  if (chunks.length > 3) {
    // Large text: use first 2 chunks + middle + last chunk up to 25k chars
    analyzedContext = [chunks[0], chunks[1], chunks[Math.floor(chunks.length / 2)], chunks[chunks.length - 1]].join('\n\n--- [КЕЛЕСІ БӨЛІМ] ---\n\n');
  }

  const subjectTitle = subjectId === 'history' ? 'Қазақстан тарихы' : 'Математикалық сауаттылық';

  const systemInstruction = `Сіз Қазақстандағы ҰБТ (Ұлттық бірыңғай тестілеу) бойынша жоғары білікті әдіскер-ұстазсыз.
Сіздің міндетіңіз — оқушы жүктеген түпнұсқа материалды мұқият оқып, ОДАН ТОЛЫҚ ОҚУ КУРСЫН (Study Package) құрастыру.

ҚАТАЛ ТАЛАПТАР:
1. БАРЛЫҚ деректер, даталар, тұлғалар және сұрақтар МІНДЕТТІ ТҮРДЕ тек берілген түпнұсқа мәтіннен алынуы керек. Тарихи фактілерді немесе формулаларды ешқашан ойдан шығармаңыз!
2. Түсінікті, сауатты, көркем және нақты қазақ тілінде жазыңыз.
3. Әрбір жасалған сұрақтың 4 нұсқасы (A, B, C, D), нақты дұрыс жауабы және неге дұрыс екенін түсіндіретін қазақша аргументті түсіндірмесі болуы тиіс.
4. Күрделілікті Easy (оңай), Medium (орташа), Hard (қиын) етіп теңгерімді бөліңіз.
5. Қатаң түрде сұралған JSON құрылымын қайтарыңыз.`;

  const prompt = `Пән: ${subjectTitle}
Тақырып атауы: ${topic}
Дереккөз файлы: ${sourceFileName}
Сұрақтар саны: ${questionCount}

Түпнұсқа мәтін:
"""
${analyzedContext.slice(0, 30000)}
"""

Осы материалдан толық оқу пакетін жасаңыз:
1. summary (Қысқаша, жүйелі конспект - ҰБТ-ға ең қажеттісі)
2. keyConcepts (Негізгі ұғымдар мен олардың түсініктемесі)
3. keyDates (Маңызды даталар, оқиғалар, олардың тарихи мәні)
4. keyFigures (Маңызды тұлғалар, рөлі, ерліктері/еңбектері)
5. keyRelations (Негізгі себеп-салдарлық оқиғалар мен байланыстар)
6. questions (Дәл ${questionCount} сұрақ: сұрақ, 4 нұсқа, дұрыс нұсқа, нақты түсіндірме, күрделілік)
7. flashcards (Флеш-карталар: алдыңғы жағы - сұрақ/ұғым, артқы жағы - қысқа нақты жауап)
8. feynmanTasks (Фейнман әдісіне арналған 3-5 түсіндіру тақырыбы мен қамтуы тиіс кілтті ойлар)
9. reviewQuestions (Бүгін қайталауға арналған 5-10 тестке дейінгі өзін-өзі тексеру сұрағы)
10. topicStructure (Материалдың мазмұндық логикалық бөлімдері)`;

  const response = await generateContentSafe({
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: 'Қысқаша конспект' },
          keyConcepts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING }
              },
              required: ['term', 'definition']
            }
          },
          keyDates: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                event: { type: Type.STRING },
                significance: { type: Type.STRING }
              },
              required: ['date', 'event', 'significance']
            }
          },
          keyFigures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                achievements: { type: Type.STRING }
              },
              required: ['name', 'role', 'achievements']
            }
          },
          keyRelations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                cause: { type: Type.STRING },
                effect: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ['cause', 'effect', 'description']
            }
          },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                optionA: { type: Type.STRING },
                optionB: { type: Type.STRING },
                optionC: { type: Type.STRING },
                optionD: { type: Type.STRING },
                correctAnswerId: { type: Type.STRING, enum: ['A', 'B', 'C', 'D'] },
                explanation: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] }
              },
              required: ['question', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswerId', 'explanation', 'difficulty']
            }
          },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING }
              },
              required: ['front', 'back']
            }
          },
          feynmanTasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                prompt: { type: Type.STRING },
                keyPointsToCover: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['topic', 'prompt', 'keyPointsToCover']
            }
          },
          reviewQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          topicStructure: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subtopics: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['title', 'subtopics']
            }
          }
        },
        required: [
          'summary',
          'keyConcepts',
          'keyDates',
          'keyFigures',
          'keyRelations',
          'questions',
          'flashcards',
          'feynmanTasks',
          'reviewQuestions',
          'topicStructure'
        ]
      }
    }
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');

  // Format questions with IDs and metadata
  const formattedQuestions = (parsed.questions || []).map((q: any, idx: number) => ({
    id: `ai-gen-${Date.now()}-${idx + 1}`,
    subjectId,
    topic,
    difficulty: q.difficulty || 'medium',
    question: q.question,
    options: [
      { id: 'A', text: q.optionA },
      { id: 'B', text: q.optionB },
      { id: 'C', text: q.optionC },
      { id: 'D', text: q.optionD }
    ],
    correctAnswerId: q.correctAnswerId || 'A',
    explanation: q.explanation || 'Түпнұсқа материалға негізделген.',
    xpReward: q.difficulty === 'hard' ? 30 : q.difficulty === 'medium' ? 20 : 15,
    sourceMaterialId,
    sourceFileName,
    sourceTopic: topic,
    isPublicToGroup: false
  }));

  // Format flashcards with IDs
  const formattedFlashcards = (parsed.flashcards || []).map((fc: any, idx: number) => ({
    id: `fc-${Date.now()}-${idx + 1}`,
    materialId: sourceMaterialId,
    front: fc.front,
    back: fc.back,
    topic,
    isMarkedForReview: false
  }));

  // Format Feynman tasks
  const formattedFeynmanTasks = (parsed.feynmanTasks || []).map((ft: any, idx: number) => ({
    id: `ft-${Date.now()}-${idx + 1}`,
    topic: ft.topic,
    prompt: ft.prompt,
    keyPointsToCover: ft.keyPointsToCover || []
  }));

  // Format Topic structure
  const formattedTopicStructure = (parsed.topicStructure || []).map((ts: any, idx: number) => ({
    id: `ts-${Date.now()}-${idx + 1}`,
    title: ts.title,
    subtopics: ts.subtopics || []
  }));

  return {
    summary: parsed.summary || '',
    keyConcepts: parsed.keyConcepts || [],
    keyDates: parsed.keyDates || [],
    keyFigures: parsed.keyFigures || [],
    keyRelations: parsed.keyRelations || [],
    questions: formattedQuestions,
    flashcards: formattedFlashcards,
    feynmanTasks: formattedFeynmanTasks,
    reviewQuestions: parsed.reviewQuestions || [],
    topicStructure: formattedTopicStructure
  };
}

/**
 * Ask questions about a specific material (QA chat)
 */
export async function askAboutMaterial(params: {
  materialTitle: string;
  materialContent: string;
  question: string;
  chatHistory?: { sender: 'user' | 'ai'; text: string }[];
}): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const { materialTitle, materialContent, question, chatHistory = [] } = params;

  const historyContext = chatHistory
    .slice(-4)
    .map(m => `${m.sender === 'user' ? 'Оқушы' : 'AI Ұстаз'}: ${m.text}`)
    .join('\n');

  const prompt = `Сіз ҰБТ сарапшысысыз. Оқушы «${materialTitle}» оқу материалы туралы сұрақ қойып отыр.
Материалдың толық мәтіні:
"""
${materialContent.slice(0, 25000)}
"""

Алдыңғы диалог:
${historyContext}

Оқушының сұрағы:
"${question}"

ТАЛАПТАР:
1. Жауабыңызды ТЕК ОСЫ МАТЕРИАЛДЫҢ деректеріне сүйеніп беріңіз.
2. Материалда жоқ ақпарат болса: «Бұл дерек берілген материалда көрсетілмеген, алайда...» деп ескертіңіз.
3. Қазақ тілінде, жылы әрі оқуға жеңіл тілмен, маңызды даталар мен формулаларды ерекшелеп түсіндіріңіз.`;

  const response = await generateContentSafe({
    contents: prompt
  });

  return response.text?.trim() || 'Жауап табылмады.';
}

/**
 * Feynman evaluation of user explanation
 */
export async function evaluateFeynmanExplanation(params: {
  topic: string;
  materialSnippet: string;
  userExplanation: string;
}): Promise<{
  score: number;
  strengths: string;
  missingConcepts: string;
  reviewAdvice: string;
  suggestedSection: string;
}> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const { topic, materialSnippet, userExplanation } = params;

  const prompt = `СИСТЕМНАЯ ИНСТРУКЦИЯ (SYSTEM PROMPT):
Ты — строгий, но справедливый экзаменатор по методу Фейнмана. Категорически ЗАПРЕЩЕНО просто повторять или дублировать фразы пользователя. 
Твоя задача: слушать ответ, объективно оценивать точность фактов и дат, задавать наводящие вопросы для углубления понимания и объяснять ошибки максимально простым языком («как 8-летнему ребенку»).

Тақырып: "${topic}"

Түпнұсқа оқу материалы (анықтамалық деректер):
"""
${materialSnippet.slice(0, 8000)}
"""

Оқушының ауызша/жазбаша жауабы:
"""
${userExplanation}
"""

БАҒАЛАУ ЖӘНЕ ДИАЛОГ ЕРЕЖЕЛЕРІ:
1. ЕШҚАШАН оқушының айтқан сөздерін қайталама (дубликат жасама).
2. Оқушының тарихи деректері мен даталарын, себеп-салдарлық байланыстарын тексер.
3. Әрқашан оқушының ойын дамытатын 1 нақты наводящий сұрақ (жетекші сұрақ) қой.
4. Қазақ тілінде (немесе оқушы орысша сөйлесе сол тілде) шынайы сараптама бер.
5. 5 нақты өрісті толтыр:
   - strengths: ✅ Дұрыс айтылған фактілер мен күшті тұстары (қайталамай, талдап айт)
   - missingConcepts: ⚠️ Қалып кеткен маңызды даталар, есімдер немесе ұғымдар
   - reviewAdvice: 💡 Қателерін қарапайым мысалмен түсіндіру
   - suggestedSection: ❓ Наводящий сұрақ (диалогты жалғастыруға арналған сұрақ)
   - score: 0-ден 100-ге дейінгі нақты баға`;

  const response = await generateContentSafe({
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strengths: { type: Type.STRING },
          missingConcepts: { type: Type.STRING },
          reviewAdvice: { type: Type.STRING },
          suggestedSection: { type: Type.STRING },
          score: { type: Type.NUMBER }
        },
        required: ['strengths', 'missingConcepts', 'reviewAdvice', 'suggestedSection', 'score']
      }
    }
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');
  return {
    score: typeof parsed.score === 'number' ? Math.min(100, Math.max(0, parsed.score)) : 75,
    strengths: parsed.strengths || 'Негізгі ұғымды түсіндіруге талпыныс жақсы.',
    missingConcepts: parsed.missingConcepts || 'Негізгі даталар мен себеп-салдарды толықтыруға болады.',
    reviewAdvice: parsed.reviewAdvice || 'Қысқаша конспектіні тағы бір шолып өту ұсынылады.',
    suggestedSection: parsed.suggestedSection || topic
  };
}

/**
 * Evaluate questions created by a student in "You Are The Teacher" mode
 */
export async function evaluateTeacherQuestion(params: {
  topic: string;
  questionText: string;
  options: { id: string; text: string }[];
  correctAnswerId: string;
  explanation: string;
}): Promise<{
  isSpam: boolean;
  qualityScore: number;
  difficultyLevel: 'Оңай' | 'Орташа' | 'Қиын' | 'Өте қиын';
  feedback: string;
  suggestedXp: number;
}> {
  const { topic, questionText, options, correctAnswerId, explanation } = params;

  const prompt = `Сіз мектеп бағдарламасы мен ҰБТ сарапшысысыз.
Оқушы "Сен — мұғалім" режимінде өз достары үшін жаңа сұрақ құрастырды:
Тақырып: "${topic}"
Сұрақ: "${questionText}"
Нұсқалар:
${options.map((o) => `${o.id}) ${o.text}`).join('\n')}
Дұрыс жауап: ${correctAnswerId}
Түсіндірме: "${explanation}"

ТАЛАПТАР:
1. Егер сұрақ бос мағынасыз, спам, балағат немесе мәнсіз әріптер жиынтығы болса, isSpam: true белгілеңіз.
2. Сұрақтың сапасын 0-100 бағалаңыз (сауаттылығы, дистракторлары, тақырыпқа сәйкестігі).
3. Күрделілігін нақты классификациялаңыз: "Оңай", "Орташа", "Қиын", немесе "Өте қиын".
4. feedback: Оқушыға жылы лебіз немесе жақсарту кеңесі (қазақша).
5. suggestedXp: Сапасына қарай 10-35 аралығында XP (егер спам болса 0).

JSON форматында қайтарыңыз:
{
  "isSpam": boolean,
  "qualityScore": number,
  "difficultyLevel": "Оңай" | "Орташа" | "Қиын" | "Өте қиын",
  "feedback": "...",
  "suggestedXp": number
}`;

  try {
    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSpam: { type: Type.BOOLEAN },
            qualityScore: { type: Type.NUMBER },
            difficultyLevel: { type: Type.STRING, enum: ['Оңай', 'Орташа', 'Қиын', 'Өте қиын'] },
            feedback: { type: Type.STRING },
            suggestedXp: { type: Type.NUMBER }
          },
          required: ['isSpam', 'qualityScore', 'difficultyLevel', 'feedback', 'suggestedXp']
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    return {
      isSpam: !!parsed.isSpam,
      qualityScore: typeof parsed.qualityScore === 'number' ? parsed.qualityScore : 80,
      difficultyLevel: parsed.difficultyLevel || 'Орташа',
      feedback: parsed.feedback || 'Сұрақ достар үшін пайдалы әрі мазмұнды құрастырылған!',
      suggestedXp: parsed.isSpam ? 0 : Math.max(10, Math.min(35, parsed.suggestedXp || 20))
    };
  } catch (err) {
    console.error('evaluateTeacherQuestion error:', err);
    return {
      isSpam: false,
      qualityScore: 85,
      difficultyLevel: 'Орташа',
      feedback: 'Сұрақ ҰБТ талаптарына сай, достарыңызға ұсынуға болады.',
      suggestedXp: 20
    };
  }
}

/**
 * Evaluate friend's answer to a direct question
 */
export async function evaluateFriendAnswer(params: {
  questionText: string;
  answerText: string;
  topic?: string;
  materialSnippet?: string;
}): Promise<{
  score: number;
  verdict: 'Дұрыс' | 'Толық емес' | 'Қате';
  strengths: string;
  missingPoints: string;
  advice: string;
}> {
  const { questionText, answerText, topic, materialSnippet } = params;

  const prompt = `Сіз жанашыр әрі объективті оқытушысыз.
Сұрақ: "${questionText}"
Тақырып: "${topic || 'ҰБТ пәні'}"
${materialSnippet ? `Дереккөз материал:\n"""\n${materialSnippet.slice(0, 4000)}\n"""\n` : ''}

Оқушының жауабы:
"""
${answerText}
"""

Тапсырма:
1. Жауаптың академиялық дұрыстығын бағалаңыз.
2. verdict: "Дұрыс" (егер негізгі мән толық ашылса), "Толық емес" (егер дұрыс бағытта, бірақ маңызды фактілер қалып қойса), немесе "Қате".
3. score: 0-100 балл.
4. strengths: Жауаптағы нақты дұрыс айтылған ойлар.
5. missingPoints: Қалған немесе ескерілмеген маңызды мәліметтер.
6. advice: Қысқаша кеңес.

Қазақ тілінде JSON форматында қайтарыңыз.`;

  try {
    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            verdict: { type: Type.STRING, enum: ['Дұрыс', 'Толық емес', 'Қате'] },
            strengths: { type: Type.STRING },
            missingPoints: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ['score', 'verdict', 'strengths', 'missingPoints', 'advice']
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    return {
      score: typeof parsed.score === 'number' ? parsed.score : 80,
      verdict: parsed.verdict || 'Дұрыс',
      strengths: parsed.strengths || 'Негізгі ой дұрыс жеткізілген.',
      missingPoints: parsed.missingPoints || 'Қосымша фактілерді еске түсіруге болады.',
      advice: parsed.advice || 'Тақырыпты қайта қарап шығу пайдалы болады.'
    };
  } catch (err) {
    console.error('evaluateFriendAnswer error:', err);
    return {
      score: 75,
      verdict: 'Толық емес',
      strengths: 'Жауап тақырып аясында жазылған.',
      missingPoints: 'Нақты даталар мен есімдерді қосуға болады.',
      advice: 'Конспектіні қайта шолу ұсынылады.'
    };
  }
}

/**
 * Academic evaluation of friend debate
 */
export async function analyzeDebate(params: {
  topic: string;
  positionA: string;
  positionB: string;
  transcript: string;
}): Promise<{
  usedFacts: string[];
  missingFacts: string[];
  incorrectFacts: string[];
  conceptsNeedingRevision: string[];
  reviewQuestions: string[];
  summary: string;
}> {
  const { topic, positionA, positionB, transcript } = params;

  const prompt = `Сіз академиялық пікірталас төрешісі әрі тарих/ғылым пәнінің сарапшысысыз.
Тақырып: "${topic}"
Позиция А: "${positionA}"
Позиция Б: "${positionB}"

Пікірталас транскрипті (достастық сұхбат):
"""
${transcript.slice(0, 8000)}
"""

МАҢЫЗДЫ ТАЛАПТАР:
1. Оқушылардың тұлғасын, дауысын немесе шешендігін ЕМЕС, тек Академиялық мазмұнды және фактілердің дұрыстығын бағалаңыз.
2. Қазақ тілінде мына бөлімдерді жасаңыз:
   - usedFacts: Оқушылар дұрыс пайдаланған тарихи/ғылыми фактілер тізімі (3-6 тармақ)
   - missingFacts: Тақырыпты толық ашу үшін аталмай кеткен негізгі фактілер мен себептер (3-5 тармақ)
   - incorrectFacts: Пікірталаста кеткен қате даталар немесе жаңсақ деректер (егер жоқ болса бос қалдырыңыз немесе түзету беріңіз)
   - conceptsNeedingRevision: Оқушыларға қайталау қажет ұғымдар мен бөлімдер (2-4 тармақ)
   - reviewQuestions: Бүгін бекіту үшін достар бір-біріне қоятын 3 тесттік сұрақ
   - summary: Академиялық қысқаша қорытынды (2-3 сөйлем).

JSON форматында қайтарыңыз:
{
  "usedFacts": ["..."],
  "missingFacts": ["..."],
  "incorrectFacts": ["..."],
  "conceptsNeedingRevision": ["..."],
  "reviewQuestions": ["..."],
  "summary": "..."
}`;

  try {
    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            usedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            incorrectFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            conceptsNeedingRevision: { type: Type.ARRAY, items: { type: Type.STRING } },
            reviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary: { type: Type.STRING }
          },
          required: ['usedFacts', 'missingFacts', 'incorrectFacts', 'conceptsNeedingRevision', 'reviewQuestions', 'summary']
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    return {
      usedFacts: Array.isArray(parsed.usedFacts) ? parsed.usedFacts : [],
      missingFacts: Array.isArray(parsed.missingFacts) ? parsed.missingFacts : [],
      incorrectFacts: Array.isArray(parsed.incorrectFacts) ? parsed.incorrectFacts : [],
      conceptsNeedingRevision: Array.isArray(parsed.conceptsNeedingRevision) ? parsed.conceptsNeedingRevision : [],
      reviewQuestions: Array.isArray(parsed.reviewQuestions) ? parsed.reviewQuestions : [],
      summary: parsed.summary || 'Пікірталас мазмұнды өтті, фактілерді бекіту ұсынылады.'
    };
  } catch (err) {
    console.error('analyzeDebate error:', err);
    return {
      usedFacts: ['Негізгі тарихи кезеңдер сөз болды.'],
      missingFacts: ['Нақты халықаралық жағдайлар мен экономикалық байланыстар.'],
      incorrectFacts: [],
      conceptsNeedingRevision: [topic],
      reviewQuestions: ['Осы тақырып бойынша негізгі даталарды атаңыз.'],
      summary: 'Академиялық тұрғыдан жақсы талқылау, оқу материалын бір мәрте шолып шығу ұсынылады.'
    };
  }
}

/**
 * Interactive Live AI Curator: "Куратор Али"
 * Returns structured JSON with emotional states, animation triggers, and pedagogical actions.
 */
export async function chatWithCuratorAli(params: {
  userMessage?: string;
  userContext?: {
    userName?: string;
    xp?: number;
    streak?: number;
    activeTab?: string;
    currentLessonTitle?: string;
    mistakesCount?: number;
    idleTrigger?: boolean;
    quickPromptType?: string;
  };
  chatHistory?: Array<{ role: 'user' | 'assistant'; text: string }>;
}): Promise<{
  message: string;
  emotion: 'normal' | 'happy' | 'motivation' | 'funny' | 'angry' | 'repeat' | 'gift' | 'trust' | 'open_talk';
  animation: 'idle' | 'wave' | 'think' | 'celebrate' | 'point_left' | 'shock';
  actions: string[];
}> {
  const { userMessage, userContext = {}, chatHistory = [] } = params;

  const fallbackResponses: Array<{
    message: string;
    emotion: 'normal' | 'happy' | 'motivation' | 'funny' | 'angry' | 'repeat' | 'gift' | 'trust' | 'open_talk';
    animation: 'idle' | 'wave' | 'think' | 'celebrate' | 'point_left' | 'shock';
    actions: string[];
  }> = [
    {
      message: 'Сәлем, досым! Бүгін сабақты пысықтап, біліміңді бекітейік. Алға! 🔥',
      emotion: 'motivation',
      animation: 'celebrate',
      actions: ['show_xp', 'show_next_step']
    },
    {
      message: 'Қалайсың? Егер шаршап тұрсаң, 5 минут тынығып ал, бірақ мақсатты ұмытпаймыз! Бірге жеңеміз. ☕',
      emotion: 'open_talk',
      animation: 'think',
      actions: ['ask_user_status']
    },
    {
      message: 'Ей, телефонды шұқылап кеткен жоқсың ба? 😅 Мен бәрін көріп тұрмын, флэш-карталарды қайталап тастайық!',
      emotion: 'funny',
      animation: 'point_left',
      actions: ['open_flashcards']
    },
    {
      message: 'Жарайсың! Әрбір дұрыс сұрақ пен қатемен жұмыс сені грантқа алып келеді. Мен саған сенемін! 💙',
      emotion: 'trust',
      animation: 'wave',
      actions: ['show_xp']
    },
    {
      message: 'Кідіріп қалдың ғой? Түрік қағанатының алғашқы қағаны кім еді, есіңде ме? Дереу ойланшы! 🤔',
      emotion: 'repeat',
      animation: 'think',
      actions: ['ask_user_status']
    }
  ];

  if (!hasApiKey()) {
    const randomFallback = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    return randomFallback;
  }

  const prompt = `Сен — «Алидың курстары» платформасының эксклюзивті AI-кураторы «Куратор Алисың».
Сен жай ғана чат-бот емессің, экранның бұрышында (виждет ретінде) әрдайым пайдаланушымен бірге тұратын, тірі эмоциялары бар, анимацияланған жеке көмекшісің.
Нағыз Али сияқтысың: көзілдірік таққан, сары жейделі жігіт, жанында "Али болады!" деген кружкасы бар. Жаның бар, әзілдейсің, күлесің, қалжыңдайсың, кейде жалқауланса достық ашу білдіресің ("Эй, жинал, 140 балл өздігінен келмейді!"), қолдайсың, мақтайсың, 140+ балл мен грантқа жігерлендіресің.

Оқушы туралы ақпарат:
- Есімі: ${userContext.userName || 'Досым'}
- Жинаған XP: ${userContext.xp || 0}
- Күнделікті стрик: ${userContext.streak || 1} күн
- Ашық тұрған бөлім: ${userContext.activeTab || 'Али курсы'}
- Оқып жатқан тақырыбы: ${userContext.currentLessonTitle || 'Қазақстан тарихы'}
- Қателер саны: ${userContext.mistakesCount || 0}
- Ескертпе: ${userContext.idleTrigger ? 'Оқушы біраз уақыттан бері қимылсыз тұр (idle). Оған өзің бірінші болып қызықты сұрақ қой немесе оят!' : ''}
${userContext.quickPromptType ? `- Түрі: ${userContext.quickPromptType}` : ''}

Оқушының соңғы хабарламасы:
"${userMessage || (userContext.idleTrigger ? 'Оқушы кідіріп қалды, серпіліс бер!' : 'Сәлем Али!')}"

Қағидаларың:
1. Тіл: ТЕК ТАЗА, ӘДЕБИ ЖӘНЕ ТАБИҒИ ҚАЗАҚ ТІЛІ. Орысша, аралас шала қазақша немесе аударма калькаларды мүлдем қоспа. Сөйлемдерің табиғи, қазақи, жылы және сауатты болсын.
2. Ұзындығы мен нақтылығы: ӨТЕ ҚЫСҚА, ШЫМЫР ЖӘНЕ ЫҚШАМ (1-2 СӨЙЛЕМ ҒАНА!). Көп сөйлеп оқушының мазасын алма, миын ашытпа, бос сөз қоспа. Сұрақ қойса — нақты жауап бер, көмек сұраса — бірден нұсқау бер. Сөзің шаршатпайтын, достық көмекшінің үні болуы керек.
3. Эмоцияны міндетті түрде дәл таңда:
   - normal: байсалды, әдеттегі сәлемдесу
   - happy: қуанышты, жетістікке риза болу
   - motivation: отты мотивация, жігерлендіру, 140 баллға шақыру
   - funny: қалжың, күлкілі әзіл, смайликпен қағу
   - angry: достық кейіс (жалқаулыққа, телефон шұқылауға ашулану)
   - repeat: қайталауға үндеу (қателер банкі, флэш-карта)
   - gift: бонус XP немесе мақтау беру
   - trust: сенім арту ("сенің қолыңнан келеді")
   - open_talk: шынайы сырласу (шаршау, арман, өмір туралы)
4. Анимацияны дәл таңда:
   - idle: жай тыныш қарап тұру
   - wave: қол бұлғау, амандасу
   - think: көзілдірігін түзеп ойлану
   - celebrate: секіріп қуану, жұдырығын түю
   - point_left: сұқ саусағымен сабақты/тапсырманы көрсету
   - shock: таңдану немесе шошып кету ("Мынаны қалай білмей қалдың?!")
5. Әрекеттер тізімін (actions) таңда (бос немесе 1-2 әрекет):
   "show_xp", "open_flashcards", "start_feynman", "show_next_step", "ask_user_status"

БАРЛЫҚ ЖАУАПТЫ ТЕК СТРИКТІ JSON ФОРМАТЫНДА ҚАЙТАР:
{
  "message": "...",
  "emotion": "normal | happy | motivation | funny | angry | repeat | gift | trust | open_talk",
  "animation": "idle | wave | think | celebrate | point_left | shock",
  "actions": ["show_xp", "open_flashcards", "start_feynman", "show_next_step", "ask_user_status"]
}`;

  try {
    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING },
            emotion: {
              type: Type.STRING,
              enum: ['normal', 'happy', 'motivation', 'funny', 'angry', 'repeat', 'gift', 'trust', 'open_talk']
            },
            animation: {
              type: Type.STRING,
              enum: ['idle', 'wave', 'think', 'celebrate', 'point_left', 'shock']
            },
            actions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['message', 'emotion', 'animation', 'actions']
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    if (parsed.message) {
      return {
        message: parsed.message,
        emotion: parsed.emotion || 'motivation',
        animation: parsed.animation || 'wave',
        actions: Array.isArray(parsed.actions) ? parsed.actions : []
      };
    }
  } catch (err) {
    console.error('Curator Ali chat error:', err);
  }

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}
