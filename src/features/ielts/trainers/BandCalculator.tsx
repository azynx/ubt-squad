import React, { useState } from 'react';
import {
  BAND_STEPS, CEFR_BANDS, cefrOfBand, formatBand, LISTENING_BANDS, minRawFor, overallBand, rawToBand,
  READING_ACADEMIC_BANDS, READING_GENERAL_BANDS,
} from '../band';
import { useIeltsLang } from '../i18n';
import { TopBar } from '../ui';
import type { TrainerProps } from './shared';

const TARGET_ROWS = [5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];

function RawField({ label, value, onChange, band }: { label: string; value: number; onChange: (value: number) => void; band: number }) {
  const id = `il-raw-${label.replace(/\W+/g, '-')}`;
  const set = (raw: string) => onChange(Math.max(0, Math.min(40, Math.round(Number(raw) || 0))));
  return (
    <div className="il-field">
      <label htmlFor={id}>{label}</label>
      <div className="il-field-row">
        <input id={id} type="range" min={0} max={40} step={1} value={value} onChange={(event) => set(event.target.value)} />
        <input className="il-input il-input--sm" type="number" inputMode="numeric" min={0} max={40} value={value} aria-label={`${label} / 40`} onChange={(event) => set(event.target.value)} />
        <output htmlFor={id}>{formatBand(band)}</output>
      </div>
    </div>
  );
}

function BandField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const id = `il-band-${label}`;
  return (
    <div className="il-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="il-select" value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {BAND_STEPS.map((band) => <option key={band} value={band}>{formatBand(band)}</option>)}
      </select>
    </div>
  );
}

export function BandCalculator({ onBack }: TrainerProps) {
  const { t } = useIeltsLang();
  const [listening, setListening] = useState(26);
  const [reading, setReading] = useState(26);
  const [general, setGeneral] = useState(false);
  const [writing, setWriting] = useState(6);
  const [speaking, setSpeaking] = useState(6);

  const readingTable = general ? READING_GENERAL_BANDS : READING_ACADEMIC_BANDS;
  const listeningBand = rawToBand(listening, LISTENING_BANDS);
  const readingBand = rawToBand(reading, readingTable);
  const overall = overallBand(listeningBand, readingBand, writing, speaking);
  const level = cefrOfBand(overall);

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">{t(['Калькулятор баллов', 'Балл калькуляторы'])}</h1>
        <p className="il-lead">
          {t([
            'Введи число верных ответов из пробного теста и оценки за Writing и Speaking — увидишь общий балл и сколько не хватает до цели.',
            'Сынақ тестіндегі дұрыс жауаптар санын және Writing мен Speaking бағаларын енгіз — жалпы балды және мақсатқа қанша жетпейтінін көресің.',
          ])}
        </p>
      </div>

      <div className="il-calc">
        <section className="il-sheet il-stack--lg">
          <RawField label="Listening" value={listening} onChange={setListening} band={listeningBand} />
          <div className="il-stack">
            <RawField label="Reading" value={reading} onChange={setReading} band={readingBand} />
            <div className="il-seg" role="group" aria-label="Reading">
              <button type="button" aria-pressed={!general} onClick={() => setGeneral(false)}>Academic</button>
              <button type="button" aria-pressed={general} onClick={() => setGeneral(true)}>General Training</button>
            </div>
          </div>
          <div className="il-grid-2">
            <BandField label="Writing" value={writing} onChange={setWriting} />
            <BandField label="Speaking" value={speaking} onChange={setSpeaking} />
          </div>
        </section>

        <section className="il-paper il-overall" data-tone="yellow" aria-live="polite">
          <p className="b-kicker">Overall band</p>
          <div className="il-overall-num">{formatBand(overall)}</div>
          <div className="il-row" style={{ justifyContent: 'center' }}>
            <span className="il-chip il-chip--ink">{level}</span>
            <span className="il-chip il-chip--paper">IELTS {CEFR_BANDS[level]}</span>
          </div>
          <p className="il-muted">
            {t([
              'Среднее четырёх секций, округлённое до половины балла: .25 и .75 округляются вверх.',
              'Төрт бөлімнің орташа мәні, жарты балға дейін дөңгелектелген: .25 пен .75 жоғары қарай дөңгелектенеді.',
            ])}
          </p>
        </section>
      </div>

      <section className="il-sheet il-stack">
        <h2 className="il-h3">{t(['Сколько верных ответов нужно для цели', 'Мақсатқа неше дұрыс жауап керек'])}</h2>
        <div className="il-table-wrap">
          <table className="il-table">
            <thead>
              <tr>
                <th>Band</th>
                <th>Listening / 40</th>
                <th>Reading / 40 · {general ? 'General' : 'Academic'}</th>
                <th>CEFR</th>
              </tr>
            </thead>
            <tbody>
              {TARGET_ROWS.map((band) => (
                <tr key={band} data-hit={band === overall}>
                  <td>{formatBand(band)}</td>
                  <td>{minRawFor(band, LISTENING_BANDS)}</td>
                  <td>{minRawFor(band, readingTable)}</td>
                  <td>{cefrOfBand(band)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="il-muted">
          {t([
            'Таблица перевода приблизительная: в каждом варианте теста границы могут сдвигаться на один-два ответа.',
            'Аудару кестесі шамамен берілген: әр тест нұсқасында шектер бір-екі жауапқа жылжуы мүмкін.',
          ])}
        </p>
      </section>
    </div>
  );
}
