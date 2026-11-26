import React, { useState } from 'react';
import { Check, CheckSquare, ExternalLink, FolderOpen, Square, Terminal } from 'lucide-react';
import type { PythonLang } from './types';

interface Props {
  language: PythonLang;
}

const SIM_COMMANDS = [
  {
    cmd: 'python --version',
    out: 'Python 3.12.7',
    note: { kk: 'Python сәтті орнатылғанын тексереді', ru: 'Проверяет установленную версию Python' },
  },
  {
    cmd: 'pip --version',
    out: 'pip 24.2 from C:\\Python312\\Lib\\site-packages\\pip (python 3.12)',
    note: { kk: 'Пакет менеджері pip дайын', ru: 'Проверяет менеджер библиотек pip' },
  },
  {
    cmd: 'python main.py',
    out: 'Салем, UBT SQUAD!\nPower: 50',
    note: { kk: 'Сенің файлыңды компьютерде іске қосады', ru: 'Запускает твой файл main.py на компьютере' },
  },
  {
    cmd: 'pip install pygame',
    out: 'Collecting pygame...\nSuccessfully installed pygame-2.6.1',
    note: { kk: 'Ойындар жасау кітапханасын орнатады', ru: 'Ставит движок для 2D-игр Pygame' },
  },
  {
    cmd: 'pip install aiogram',
    out: 'Collecting aiogram...\nSuccessfully installed aiogram-3.13.1',
    note: { kk: 'Telegram бот жасау кітапханасын орнатады', ru: 'Ставит фреймворк для Telegram-ботов' },
  },
];

export const PythonSetupGuide: React.FC<Props> = ({ language }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [os, setOs] = useState<'win' | 'mac' | 'linux'>('win');
  const [addToPath, setAddToPath] = useState(true);
  const [termLog, setTermLog] = useState<Array<{ cmd: string; out: string; ok: boolean }>>([
    { cmd: 'python --version', out: 'Python 3.12.7', ok: true },
  ]);

  const runSim = (cmd: string, out: string) => {
    if (os === 'win' && !addToPath && (cmd.startsWith('python') || cmd.startsWith('pip'))) {
      setTermLog((prev) => [
        ...prev.slice(-4),
        {
          cmd,
          out: tr(
            "❌ 'python' командасы табылмады! Орнату терезесінде «Add python.exe to PATH» құсбелгісін қос!",
            "❌ Ошибка: «python» не является внутренней командой! Ты забыл поставить галочку «Add python.exe to PATH»!",
          ),
          ok: false,
        },
      ]);
      return;
    }
    setTermLog((prev) => [...prev.slice(-4), { cmd, out, ok: true }]);
  };

  return (
    <div className="py-setup-grid">
      {/* Left: Step-by-step OS & VS Code instructions */}
      <div className="py-paper-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="py-badge-paper">💻 {tr('1-ҚАДАМ · КОМПЬЮТЕРГЕ ОРНАТУ', 'ШАГ 1 · УСТАНОВКА НА КОМПЬЮТЕР')}</span>
          <div className="flex gap-1.5">
            {(['win', 'mac', 'linux'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className="py-paper-tab"
                data-active={os === k}
                onClick={() => setOs(k)}
              >
                {k === 'win' ? 'Windows' : k === 'mac' ? 'macOS' : 'Linux'}
              </button>
            ))}
          </div>
        </div>

        <h2 className="py-paper-h2">
          {tr('Шынайы бағдарламашы сияқты Python + VS Code орнату', 'Как установить Python и VS Code как настоящий разработчик')}
        </h2>

        {os === 'win' && (
          <div className="py-setup-steps">
            <div className="py-setup-step">
              <strong>1. {tr('Ресми сайттан Python жүктеу', 'Скачай официальный Python 3.12+')}</strong>
              <p>
                {tr(
                  'python.org/downloads сайтына кіріп, сары батырма "Download Python 3.12.x" бас.',
                  'Зайди на сайт python.org/downloads и нажми жёлтую кнопку «Download Python 3.12.x».',
                )}{' '}
                <a href="https://www.python.org/downloads/" target="_blank" rel="noopener noreferrer" className="underline font-bold inline-flex items-center gap-1">
                  python.org <ExternalLink size={12} />
                </a>
              </p>
            </div>

            {/* Interactive PATH Simulator */}
            <div className="py-installer-mock">
              <div className="text-xs font-extrabold text-slate-300 mb-2">
                🪟 Install Python 3.12.7 (64-bit) — {tr('Интерактивті тексеру!', 'Кликни галочку внизу!')}
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-700 p-3 space-y-2 text-xs text-slate-200">
                <div className="font-bold text-cyan-300">→ Install Now (includes IDLE, pip and documentation)</div>
                <div className="opacity-75">☑ Use admin privileges when installing py.exe</div>
                <button
                  type="button"
                  onClick={() => setAddToPath((v) => !v)}
                  className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-lg font-extrabold cursor-pointer transition-colors"
                  style={{
                    background: addToPath ? 'rgba(94, 227, 143, 0.2)' : 'rgba(255, 92, 108, 0.2)',
                    border: `2px solid ${addToPath ? '#5ee38f' : '#ff5c6c'}`,
                    color: addToPath ? '#86efac' : '#fecdd3',
                  }}
                >
                  {addToPath ? <CheckSquare size={16} /> : <Square size={16} />}
                  <span>Add python.exe to PATH  ← {tr('ЕҢ МАҢЫЗДЫ ҚҰСБЕЛГІ!', 'САМАЯ ВАЖНАЯ ГАЛОЧКА!')}</span>
                </button>
              </div>
              <p className="text-[11.5px] m-0 mt-2 text-slate-700 font-semibold">
                {addToPath
                  ? tr('✅ Галочка қосулы: оң жақтағы терминалда python --version жақсы жұмыс істейді!', '✅ Галочка включена! Попробуй команды в терминале справа.')
                  : tr('⚠️ Галочка алынып тасталды — оң жақтағы терминалда тексеріп көр, Windows қате береді!', '⚠️ Галочка снята! Нажми кнопку в терминале справа и посмотри ошибку Windows.')}
              </p>
            </div>
          </div>
        )}

        {os === 'mac' && (
          <div className="py-setup-steps">
            <div className="py-setup-step">
              <strong>1. macOS: python.org немесе Homebrew</strong>
              <p>
                {tr(
                  'python.org/downloads сайтынан .pkg жүктеп орнат НЕмесе терминалда brew install python3 жаз. Mac-та команда python3 main.py деп жазылады!',
                  'Скачай установщик .pkg с python.org/downloads или напиши в Terminal: brew install python. Важно: на macOS вместо python пишется python3!',
                )}
              </p>
            </div>
          </div>
        )}

        {os === 'linux' && (
          <div className="py-setup-steps">
            <div className="py-setup-step">
              <strong>1. Ubuntu / Debian</strong>
              <p>
                <code>sudo apt update && sudo apt install python3 python3-pip python3-venv</code>
              </p>
            </div>
          </div>
        )}

        {/* VS Code Guide */}
        <div className="py-vscode-box">
          <div className="flex items-center gap-2 font-black text-sm">
            <FolderOpen size={16} />
            <span>2. {tr('VS Code редакторын баптау (3 минут)', 'Настройка VS Code (главный редактор профи)')}</span>
          </div>
          <ol className="m-0 pl-5 text-xs space-y-1.5 font-medium">
            <li>
              {tr('code.visualstudio.com сайтынан VS Code орнат.', 'Скачай и установи Visual Studio Code с code.visualstudio.com.')}
            </li>
            <li>
              {tr(
                'Сол жақ мәзірде Extensions (Ctrl+Shift+X) ашып, "Python" (Microsoft) кеңейтімін орнат.',
                'Открой вкладку Extensions (Ctrl+Shift+X) и нажми Install на первом расширении «Python» от Microsoft.',
              )}
            </li>
            <li>
              {tr(
                'Компьютерде my_project бумасын аш, ішіне main.py жаса (немесе біздің IDE-ден ⬇ Скачать .py бас) да жоғарғы оң жақтағы ▶ Play түймесін бас!',
                'Создай папку проекта, кинь туда скачанный из нашего курса файл main.py и нажми кнопку ▶ Play в правом верхнем углу VS Code!',
              )}
            </li>
          </ol>
        </div>
      </div>

      {/* Right: Interactive Terminal Simulator */}
      <div className="py-term-card">
        <div className="py-term-head">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
            <Terminal size={15} />
            <span>{tr('Интерактивті Терминал (Тексеріп көр)', 'Интерактивный Терминал — нажми любую команду')}</span>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            PATH: {os !== 'win' || addToPath ? 'ON ✓' : 'OFF ⚠️'}
          </span>
        </div>

        <div className="py-term-cmds">
          {SIM_COMMANDS.map((item) => (
            <button
              key={item.cmd}
              type="button"
              className="py-term-cmd-btn"
              onClick={() => runSim(item.cmd, item.out)}
            >
              <code>$ {item.cmd}</code>
              <span>{item.note[language]}</span>
            </button>
          ))}
        </div>

        <div className="py-term-screen" role="log" aria-live="polite">
          {termLog.map((entry, i) => (
            <div key={i} className="mb-2.5">
              <div className="text-cyan-300 font-bold">PS C:\Users\Dev\squad_project&gt; {entry.cmd}</div>
              <pre className={`m-0 whitespace-pre-wrap text-xs mt-0.5 ${entry.ok ? 'text-emerald-300' : 'text-rose-400'}`}>
                {entry.out}
              </pre>
            </div>
          ))}
        </div>

        <div className="text-xs text-slate-300 bg-slate-900/90 border border-slate-700 rounded-xl p-3 flex items-start gap-2">
          <Check size={15} className="text-emerald-400 shrink-0 mt-0.5" />
          <span>
            {tr(
              'Кеңес: Кез келген сабақтағы кодтың үстінде «⬇ .py жүктеу» батырмасы бар — өз кодыңды компьютерде де іске қосып көр!',
              'Совет: В нашем редакторе есть кнопка «⬇ Скачать .py» — любой свой код ты можешь сразу скачать и запустить локально в VS Code!',
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
