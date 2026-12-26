import { getAiClient, generateContentSafe, extractTextFromFile } from './aiService';

export interface ExtractedQuestionResult {
  questionText: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctAnswer: 'A' | 'B' | 'C' | 'D' | null;
  explanation: string;
  topicName: string;
  difficulty: 'easy' | 'medium' | 'hard';
  needsReview: boolean;
  reviewReason?: string;
}

/**
 * Parses uploaded document (PDF, TXT, DOCX, image) and extracts questions
 * according to ҰБТ specification. If answer is uncertain, marks needsReview = true.
 */
export async function parseSourceMaterialForUnt(params: {
  fileBase64?: string;
  fileName?: string;
  fileMime?: string;
  rawText?: string;
  subjectId: string;
  subjectName: string;
  topicName?: string;
  sourceType?: string;
  yearOrVersion?: string;
}): Promise<{
  textExtracted: string;
  questions: ExtractedQuestionResult[];
  sourceTitle: string;
}> {
  let contentText = params.rawText || '';

  if (params.fileBase64 && (!contentText || contentText.length < 50)) {
    try {
      const extracted = await extractTextFromFile(
        params.fileBase64,
        params.fileName || 'document.pdf',
        params.fileMime || 'application/pdf'
      );
      contentText = extracted || '';
    } catch (err: any) {
      console.warn('Text extraction fallback for Mock UNT source:', err);
    }
  }

  // If still empty and image/base64, use multimodal Gemini prompt
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const prompt = `Сіз — Қазақстандағы ҰБТ (Ұлттық Бірыңғай Тестілеу) сарапшысысыз.
Берілген құжат мәтінінен ҰБТ форматындағы сұрақтарды анықтап, талдап, құрылымдап шығарыңыз.

Пән: ${params.subjectName} (${params.subjectId})
Тақырып: ${params.topicName || 'Жалпы пән'}
Жыл/Нұсқа: ${params.yearOrVersion || '2025'}

МАҢЫЗДЫ ЕРЕЖЕЛЕР:
1. Әр сұраққа 4 жауап нұсқасын (A, B, C, D) нақтылаңыз.
2. ЕГЕР ДҰРЫС ЖАУАП МӘТІНДЕ НАҚТЫ БЕРІЛМЕСЕ НЕМЕСЕ 100% КҮМӘНСІЗ ТАБЫЛМАСА:
   - ӨЗІҢІЗДЕН ЖАЛҒАН ЖАУАП ОЙЛАП ТАППАҢЫЗ!
   - "needsReview": true етіп белгілеңіз.
   - "correctAnswer": "A" (немесе күмән тудырған нұсқа) қойып, "reviewReason": "⚠️ Дұрыс жауапты тексеру қажет" деп жазыңыз.
3. Әр сұраққа толық әрі сауатты қазақша түсіндірме (explanation) қосыңыз.
4. Құжаттан барлық табылған сұрақтарды JSON массиві түрінде қайтарыңыз.

Құжат үзіндісі:
"""
${contentText.slice(0, 30000)}
"""

Жауапты ТЕК келесі JSON форматында беріңіз:
{
  "questions": [
    {
      "questionText": "Сұрақтың толық мәтіні",
      "options": [
        { "id": "A", "text": "Нұсқа A" },
        { "id": "B", "text": "Нұсқа B" },
        { "id": "C", "text": "Нұсқа C" },
        { "id": "D", "text": "Нұсқа D" }
      ],
      "correctAnswer": "A",
      "explanation": "Неге бұл жауап дұрыс екендігі туралы түсіндірме",
      "topicName": "Тақырып атауы",
      "difficulty": "easy" | "medium" | "hard",
      "needsReview": false,
      "reviewReason": ""
    }
  ]
}`;

  const response = await generateContentSafe({
    contents: prompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  const rawJson = response.text?.trim() || '{}';
  let parsedData: any = { questions: [] };
  try {
    parsedData = JSON.parse(rawJson);
  } catch (e) {
    console.error('Error parsing AI extracted questions JSON:', e);
  }

  const cleanQuestions: ExtractedQuestionResult[] = (parsedData.questions || []).map((q: any) => ({
    questionText: q.questionText || 'Сұрақ мәтіні',
    options: (q.options || []).map((opt: any, idx: number) => ({
      id: (['A', 'B', 'C', 'D'][idx] || 'A') as 'A' | 'B' | 'C' | 'D',
      text: opt.text || String(opt)
    })),
    correctAnswer: q.correctAnswer || 'A',
    explanation: q.explanation || 'ҰБТ форматына бейімделген пробный сұрақ.',
    topicName: q.topicName || params.topicName || params.subjectName,
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    needsReview: q.needsReview === true || !q.correctAnswer,
    reviewReason: q.reviewReason || (q.needsReview ? '⚠️ Дұрыс жауапты тексеру қажет' : undefined)
  }));

  return {
    textExtracted: contentText.slice(0, 2000),
    questions: cleanQuestions,
    sourceTitle: params.fileName || `${params.subjectName} материалы`
  };
}

/**
 * AI Question Generator: Generates ORIGINAL ҰБТ-spec questions in bulk (10, 20, 50, 100).
 * Does not copy verbatim copyrighted tests, creates fresh questions adhering to standard.
 */
export async function generateAiOriginalQuestions(params: {
  subjectId: string;
  subjectName: string;
  topicName?: string;
  count: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  materialContext?: string;
}): Promise<ExtractedQuestionResult[]> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI функцияларын пайдалану үшін Gemini API key қажет.');
  }

  const requestedCount = Math.min(Math.max(params.count || 10, 5), 50); // limit per single prompt chunk for stability

  const prompt = `Сіз — Қазақстан Ұлттық Бірыңғай Тестілеуінің (ҰБТ) кәсіби тест құрастырушы сарапшысысыз.
Берілген пән мен тақырып бойынша ҰБТ форматына 100% сәйкес келетін ${requestedCount} ТЫҢ, ЖАҢА, АВТОРЛЫҚ сұрақ құрастырыңыз.

Пән: ${params.subjectName} (${params.subjectId})
Тақырып: ${params.topicName || 'Пәннің негізгі бөлімдері'}
Күрделілік деңгейі: ${params.difficulty || 'аралас (easy/medium/hard)'}
${params.materialContext ? `Қосымша оқу материал контексті: """${params.materialContext.slice(0, 5000)}"""` : ''}

ТАЛАПТАР:
1. Сұрақтар түпнұсқа (ORIGINAL) болуы керек. Ешқандай жабық/жеке авторлық құқықты бұзбай, ресми бағдарламаға сәйкес құрастырыңыз.
2. Әр сұраққа нақты 4 нұсқа: A, B, C, D. Жауаптар біркелкі, шатастыратын логикалық дистракторлармен құрылсын.
3. Тек 1 ғана нақты дұрыс жауап болуы тиіс.
4. "explanation" өрісінде: Неге осы жауап дұрыс екенін және қалғандары неге қате екенін түсіндіретін сапалы академиялық қазақша түсіндірме жазыңыз.
5. "needsReview": false деп қойыңыз (себебі жауапты өзіңіз нақты біліп құрастырасыз).

Жауапты ТЕК келесі JSON форматында қайтарыңыз:
{
  "questions": [
    {
      "questionText": "Сұрақтың анық қазақша мәтіні",
      "options": [
        { "id": "A", "text": "1-нұсқа" },
        { "id": "B", "text": "2-нұсқа" },
        { "id": "C", "text": "3-нұсқа" },
        { "id": "D", "text": "4-нұсқа" }
      ],
      "correctAnswer": "A",
      "explanation": "Толық түсіндірме",
      "topicName": "${params.topicName || params.subjectName}",
      "difficulty": "medium",
      "needsReview": false
    }
  ]
}`;

  const response = await generateContentSafe({
    contents: prompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  const rawJson = response.text?.trim() || '{}';
  let parsedData: any = { questions: [] };
  try {
    parsedData = JSON.parse(rawJson);
  } catch (e) {
    console.error('Error parsing AI generated questions JSON:', e);
  }

  return (parsedData.questions || []).map((q: any) => ({
    questionText: q.questionText || 'Сұрақ мәтіні',
    options: (q.options || []).map((opt: any, idx: number) => ({
      id: (['A', 'B', 'C', 'D'][idx] || 'A') as 'A' | 'B' | 'C' | 'D',
      text: opt.text || String(opt)
    })),
    correctAnswer: q.correctAnswer || 'A',
    explanation: q.explanation || 'ҰБТ форматына бейімделген жаңа сұрақ.',
    topicName: q.topicName || params.topicName || params.subjectName,
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : (params.difficulty || 'medium'),
    needsReview: false
  }));
}
