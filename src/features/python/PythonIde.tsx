import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Bug,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FlaskConical,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';
import { analyzeCodeHint, runLessonTests, runPython } from './pyEngine';
import { PythonVisualStage } from './PythonVisualStage';
import type { LessonTestCase, LessonTestResult, PyRunResult, PythonLang } from './types';

interface Props {
  code: string;
  onChange: (next: string) => void;
  starterCode?: string;
  inputsText: string;
  onInputsChange: (next: string) => void;
  language: PythonLang;
  filename?: string;
  tests?: LessonTestCase[];
  taskPrompt?: string;
  onRunResult?: (res: PyRunResult) => void;
  onTestsResult?: (results: LessonTestResult[], passedAll: boolean, res: PyRunResult | null) => void;
  autoRunOnMount?: boolean;
}

type OutputTab = 'console' | 'tests' | 'debugger' | 'visual' | 'mentor';

const PY_KEYWORDS = new Set([
  'def',
  'class',
  'if',
  'elif',
  'else',
  'for',
  'in',
  'while',
  'break',
  'continue',
  'return',
  'import',
  'from',
  'as',
  'and',
  'or',
  'not',
  'is',
  'pass',
  'True',
  'False',
  'None',
  'assert',
  'lambda',
  'global',
  'try',
  'except',
]);

const PY_BUILTINS = new Set([
  'print',
  'input',
  'len',
  'range',
  'int',
  'float',
  'str',
  'bool',
  'list',
  'dict',
  'set',
  'tuple',
  'sum',
  'min',
  'max',
  'abs',
  'round',
  'sorted',
  'reversed',
  'enumerate',
  'zip',
  'map',
  'filter',
  'ord',
  'chr',
  'type',
  'any',
  'all',
  'canvas',
  'game',
  'ai',
  'math',
  'random',
  'self',
]);

const SNIPPETS = [
  { label: 'print()', text: 'print()' },
  { label: 'f"..."', text: 'f"{val}"' },
  { label: 'if / else', text: 'if cond:\n    \nelse:\n    ' },
  { label: 'for range', text: 'for i in range(5):\n    ' },
  { label: 'def fn()', text: 'def solve(x):\n    return x\n' },
  { label: 'class', text: 'class Item:\n    def __init__(self, x):\n        self.x = x\n' },
  { label: 'canvas.circle', text: 'canvas.circle(200, 150, 35, "#5ee38f")' },
  { label: 'game.setup()', text: 'game.setup(mode="snake", title="Cyber", speed=6, win_score=8)' },
  { label: 'ai.train_linear', text: 'model = ai.train_linear([1, 2, 3], [50, 75, 100])' },
];

export function downloadPythonFile(filename: string, content: string): void {
  try {
    const blob = new Blob([content], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.py') ? filename : `${filename}.py`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // ignore in headless tests
  }
}

function highlightLine(line: string, lineIdx: number): React.ReactNode {
  if (!line) return '\n';
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < line.length) {
    const ch = line[i];
    if (ch === '#') {
      nodes.push(
        <span key={`${lineIdx}-${k++}`} className="py-hl-comment">
          {line.slice(i)}
        </span>,
      );
      break;
    }
    if ((ch === 'f' || ch === 'F') && (line[i + 1] === '"' || line[i + 1] === "'")) {
      const q = line[i + 1];
      let j = i + 2;
      while (j < line.length && line[j] !== q) {
        if (line[j] === '\\') j += 2;
        else j++;
      }
      if (j < line.length) j++;
      nodes.push(
        <span key={`${lineIdx}-${k++}`} className="py-hl-str">
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) {
        if (line[j] === '\\') j += 2;
        else j++;
      }
      if (j < line.length) j++;
      nodes.push(
        <span key={`${lineIdx}-${k++}`} className="py-hl-str">
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < line.length && /[0-9._]/.test(line[j])) j++;
      nodes.push(
        <span key={`${lineIdx}-${k++}`} className="py-hl-num">
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      let cls = '';
      if (PY_KEYWORDS.has(word)) cls = 'py-hl-kw';
      else if (PY_BUILTINS.has(word)) cls = 'py-hl-builtin';
      else if (line[j] === '(') cls = 'py-hl-fn';

      if (cls) {
        nodes.push(
          <span key={`${lineIdx}-${k++}`} className={cls}>
            {word}
          </span>,
        );
      } else {
        nodes.push(word);
      }
      i = j;
      continue;
    }
    nodes.push(ch);
    i++;
  }
  return nodes;
}

export const PythonIde: React.FC<Props> = ({
  code,
  onChange,
  starterCode,
  inputsText,
  onInputsChange,
  language,
  filename = 'main.py',
  tests,
  taskPrompt,
  onRunResult,
  onTestsResult,
  autoRunOnMount = false,
}) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [tab, setTab] = useState<OutputTab>('console');
  const [runResult, setRunResult] = useState<PyRunResult | null>(null);
  const [testResults, setTestResults] = useState<LessonTestResult[]>([]);
  const [debugStepIdx, setDebugStepIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorText, setMentorText] = useState<string>('');

  const parsedInputs = useMemo(() => (inputsText ? inputsText.split('\n') : []), [inputsText]);
  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code]);

  const highlightedLines = useMemo(() => {
    const lines = code.split('\n');
    return lines.map((l, idx) => (
      <React.Fragment key={idx}>
        {highlightLine(l, idx)}
        {idx < lines.length - 1 ? '\n' : ''}
      </React.Fragment>
    ));
  }, [code]);

  const handleRun = useCallback(() => {
    const res = runPython(code, { inputs: parsedInputs });
    setRunResult(res);
    setDebugStepIdx(Math.max(0, res.trace.length - 1));
    onRunResult?.(res);
    if (res.ok && (res.gameConfig || res.canvasOps.length > 0 || res.aiVisuals.length > 0)) {
      setTab('visual');
    } else {
      setTab('console');
    }
  }, [code, parsedInputs, onRunResult]);

  const handleCheckTests = useCallback(() => {
    const res = runPython(code, { inputs: parsedInputs, seed: 42 });
    setRunResult(res);
    setDebugStepIdx(Math.max(0, res.trace.length - 1));
    if (!tests || tests.length === 0) {
      onRunResult?.(res);
      setTab('console');
      return;
    }
    const results = runLessonTests(code, tests);
    setTestResults(results);
    const passedAll = results.length > 0 && results.every((t) => t.passed);
    setTab('tests');
    onTestsResult?.(results, passedAll, res);
  }, [code, parsedInputs, tests, onRunResult, onTestsResult]);

  useEffect(() => {
    if (autoRunOnMount) {
      const res = runPython(code, { inputs: parsedInputs });
      setRunResult(res);
      setDebugStepIdx(Math.max(0, res.trace.length - 1));
      if (res.ok && (res.gameConfig || res.canvasOps.length > 0 || res.aiVisuals.length > 0)) {
        setTab('visual');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAskMentor = async () => {
    setTab('mentor');
    setMentorLoading(true);
    const fallback = analyzeCodeHint(code, runResult?.error ?? null, language);
    try {
      const response = await apiFetch('/api/ai/python-mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          taskPrompt: taskPrompt || '',
          errorText: runResult?.error ? `${runResult.error.type}: ${runResult.error.raw}` : '',
          language,
        }),
      });
      if (!response.ok) {
        setMentorText(fallback);
        return;
      }
      const data = await response.json();
      setMentorText(data.reply || fallback);
    } catch {
      setMentorText(fallback);
    } finally {
      setMentorLoading(false);
    }
  };

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey && tests && tests.length > 0) handleCheckTests();
      else handleRun();
      return;
    }

    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    if (e.key === 'Tab') {
      e.preventDefault();
      const next = code.slice(0, start) + '    ' + code.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      });
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const before = code.slice(0, start);
      const currentLine = before.split('\n').pop() || '';
      const baseIndentMatch = currentLine.match(/^( *)/);
      const baseIndent = baseIndentMatch ? baseIndentMatch[1] : '';
      const extra = currentLine.trimEnd().endsWith(':') ? '    ' : '';
      const insert = '\n' + baseIndent + extra;
      const next = before + insert + code.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          const caret = start + insert.length;
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = caret;
        }
      });
    }
  };

  const insertSnippet = (snippet: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      onChange(code + (code.endsWith('\n') || !code ? '' : '\n') + snippet);
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const next = code.slice(0, start) + snippet + code.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + snippet.length;
      }
    });
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const activeDebugTrace = runResult?.trace[debugStepIdx] ?? null;
  const highlightedDebugLine = tab === 'debugger' ? activeDebugTrace?.line ?? null : null;
  const errorLine = runResult?.error?.line ?? null;
  const hasVisuals = !!runResult && (runResult.canvasOps.length > 0 || !!runResult.gameConfig || runResult.aiVisuals.length > 0);
  const passedCount = testResults.filter((t) => t.passed).length;

  return (
    <div className="py-ide">
      <div className="py-ide-toolbar">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-200">
          <Terminal size={15} className="text-emerald-400" />
          <span>{filename}</span>
          {runResult && (
            <span className="text-[11px] font-normal text-slate-400">
              ({runResult.durationMs} ms · {runResult.steps} {tr('қадам', 'шагов')})
            </span>
          )}
        </div>

        <div className="py-ide-actions">
          <button type="button" className="py-btn py-btn--run" onClick={handleRun} title="Ctrl + Enter">
            <Play size={13} />
            <span>{tr('Іске қосу', 'Запустить')}</span>
          </button>

          {tests && tests.length > 0 && (
            <button type="button" className="py-btn py-btn--test" onClick={handleCheckTests} title="Ctrl + Shift + Enter">
              <CheckCircle2 size={13} />
              <span>{tr('Тексеру', 'Проверить')}</span>
            </button>
          )}

          <button type="button" className="py-btn py-btn--ai" onClick={handleAskMentor}>
            <Bot size={13} />
            <span>{tr('Ментор', 'ИИ-Ментор')}</span>
          </button>

          <button
            type="button"
            className="py-btn"
            onClick={() => downloadPythonFile(filename, code)}
            title={tr('Компьютерге .py файлын жүктеу', 'Скачать файл .py на компьютер')}
          >
            <Download size={13} />
            <span>.py</span>
          </button>

          <button type="button" className="py-btn" onClick={handleCopy} title={tr('Көшіру', 'Копировать')}>
            <Copy size={13} />
            {copied && <span>✓</span>}
          </button>

          {starterCode !== undefined && (
            <button
              type="button"
              className="py-btn"
              onClick={() => onChange(starterCode)}
              title={tr('Қалпына келтіру', 'Сбросить код')}
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="py-snippets" aria-label={tr('Жылдам үлгілер', 'Быстрые сниппеты')}>
        {SNIPPETS.map((s) => (
          <button key={s.label} type="button" className="py-chip" onClick={() => insertSnippet(s.text)}>
            + {s.label}
          </button>
        ))}
      </div>

      <div className="py-editor-shell">
        <div className="py-gutter" ref={gutterRef} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, idx) => {
            const ln = idx + 1;
            return (
              <div
                key={ln}
                className="py-gutter-line"
                data-debug={highlightedDebugLine === ln || undefined}
                data-err={errorLine === ln || undefined}
              >
                {ln}
              </div>
            );
          })}
        </div>

        <div className="py-editor-area">
          <pre ref={preRef} className="py-editor-highlight" aria-hidden="true">
            {highlightedLines}
          </pre>
          <textarea
            ref={textareaRef}
            className="py-editor-input"
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={tr('Python код редакторы', 'Редактор кода Python')}
          />
        </div>
      </div>

      <div className="py-out-tabs">
        <button type="button" className="py-out-tab" data-active={tab === 'console'} onClick={() => setTab('console')}>
          <Terminal size={13} />
          <span>{tr('Консоль', 'Консоль')}</span>
        </button>

        {tests && tests.length > 0 && (
          <button type="button" className="py-out-tab" data-active={tab === 'tests'} onClick={() => setTab('tests')}>
            <FlaskConical size={13} />
            <span>
              {tr('Тесттер', 'Авто-тесты')}
              {testResults.length > 0 ? ` (${passedCount}/${testResults.length})` : ''}
            </span>
          </button>
        )}

        <button type="button" className="py-out-tab" data-active={tab === 'debugger'} onClick={() => setTab('debugger')}>
          <Bug size={13} />
          <span>
            {tr('Отладчик', 'Отладчик')}
            {runResult ? ` (${runResult.trace.length})` : ''}
          </span>
        </button>

        <button type="button" className="py-out-tab" data-active={tab === 'visual'} onClick={() => setTab('visual')}>
          <Eye size={13} />
          <span>
            {tr('Ойын / Графика / ИИ', 'Визуализация / Игра')}
            {hasVisuals ? ' ✨' : ''}
          </span>
        </button>

        <button type="button" className="py-out-tab" data-active={tab === 'mentor'} onClick={() => setTab('mentor')}>
          <Bot size={13} />
          <span>{tr('Ментор', 'ИИ-Ментор')}</span>
        </button>
      </div>

      <div className="py-out-body">
        {tab === 'console' && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold text-slate-400">
                {tr('Кіріс деректер (input() — "|" арқылы бөл):', 'Входные данные (stdin для input(), через "|"):')}
              </label>
              <input
                type="text"
                value={inputsText.replace(/\n/g, ' | ')}
                onChange={(e) => onInputsChange(e.target.value.split('|').map((s) => s.trim()).join('\n'))}
                placeholder={tr('Мысалы: Ali | 100 | 1.5', 'Например: Ali | 100 | 1.5')}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-amber-200 font-mono outline-none focus:border-amber-400"
              />
            </div>

            {runResult?.error && (
              <div className="py-err-card" role="alert">
                <div className="flex items-center gap-2 font-extrabold text-rose-300">
                  <AlertTriangle size={15} />
                  <span>{runResult.error[language]}</span>
                </div>
                <div className="text-xs text-rose-100/90">💡 {language === 'ru' ? runResult.error.tipRu : runResult.error.tipKk}</div>
              </div>
            )}

            <pre className="py-console-pre">
              {runResult
                ? runResult.stdout.length > 0
                  ? runResult.stdout.join('\n')
                  : runResult.ok
                    ? tr('(Код сәтті орындалды · консоль бос)', '(Код выполнен без ошибок · вывод пуст)')
                    : tr('(Қатеге байланысты тоқтады)', '(Выполнение остановлено из-за ошибки)')
                : tr('Ctrl+Enter басып кодты іске қос...', 'Нажми «Запустить» (или Ctrl+Enter), чтобы выполнить код...')}
            </pre>
          </>
        )}

        {tab === 'tests' && (
          <div className="space-y-2">
            {testResults.length === 0 ? (
              <p className="text-xs text-slate-400 m-0">
                {tr('«Тексеру» батырмасын басып авто-тесттерді іске қос.', 'Нажми «Проверить», чтобы прогнать все автоматические тесты.')}
              </p>
            ) : (
              testResults.map((t) => (
                <div key={t.id} className="py-test-row" data-pass={t.passed}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-100 flex items-center gap-1.5">
                      {t.passed ? (
                        <CheckCircle2 size={14} className="text-emerald-400" />
                      ) : (
                        <XCircle size={14} className="text-rose-400" />
                      )}
                      {t.title[language]}
                    </span>
                    <span className={t.passed ? 'text-emerald-300 font-extrabold' : 'text-rose-300 font-extrabold'}>
                      {t.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  {!t.passed && (
                    <div className="text-[11px] text-slate-300 font-mono">
                      <div>{tr('Күтілді:', 'Ожидалось:')} {t.expected}</div>
                      <div className="text-rose-300">{tr('Алынды:', 'Получено:')} {t.actual}</div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'debugger' && (
          <div className="space-y-3">
            {!runResult || runResult.trace.length === 0 ? (
              <p className="text-xs text-slate-400 m-0">
                {tr(
                  'Айнымалылар тарихын көру үшін алдымен кодты іске қос.',
                  'Сначала запусти код — здесь появится пошаговая лента времени всех переменных в памяти.',
                )}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-amber-300">
                    {tr('Қадам', 'Шаг')} {debugStepIdx + 1} / {runResult.trace.length} ·{' '}
                    {tr('Жол', 'Строка')} #{activeDebugTrace?.line}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, runResult.trace.length - 1)}
                    value={debugStepIdx}
                    onChange={(e) => setDebugStepIdx(Number(e.target.value))}
                    className="w-48 accent-emerald-400"
                    aria-label={tr('Қадам бойынша отладчик', 'Ползунок шагов отладчика')}
                  />
                </div>
                <div className="py-vars-grid">
                  {activeDebugTrace &&
                    Object.entries(activeDebugTrace.locals).map(([name, info]) => (
                      <div key={name} className="py-var-card">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                          <span className="text-cyan-300 font-bold">{name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-purple-300">{info.type}</span>
                        </div>
                        <div className="text-emerald-300 break-all">{info.preview}</div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'visual' && (
          <PythonVisualStage
            canvasOps={runResult?.canvasOps ?? []}
            gameConfig={runResult?.gameConfig ?? null}
            aiVisuals={runResult?.aiVisuals ?? []}
            language={language}
          />
        )}

        {tab === 'mentor' && (
          <div className="space-y-2 text-xs text-slate-200">
            <div className="flex items-center gap-2 font-extrabold text-purple-300">
              <Bot size={15} />
              <span>{tr('SQUAD Python Ментор талдауы', 'Разбор от ИИ-Ментора SQUAD')}</span>
            </div>
            {mentorLoading ? (
              <p className="text-slate-400">{tr('Кодыңды талдап жатырмын...', 'Анализирую твой код...')}</p>
            ) : (
              <div className="rounded-xl bg-slate-950 border border-purple-500/30 p-3 whitespace-pre-wrap leading-relaxed">
                {mentorText || analyzeCodeHint(code, runResult?.error ?? null, language)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
