import { SubjectIllustration } from './SubjectIllustrations';

export function LaunchArt() {
  return <svg className="deck-sky" viewBox="0 0 460 230" aria-hidden="true">
    <g transform="rotate(-18 265 122)" fill="none" stroke="#a8ebff">
      <ellipse cx="265" cy="122" rx="214" ry="75" opacity=".44"/>
      <ellipse cx="265" cy="122" rx="178" ry="61" strokeDasharray="3 9" opacity=".6"/>
      <circle cx="51" cy="122" r="5" fill="#affff2"/>
    </g>
    <circle cx="248" cy="113" r="91" fill="#8ef6ff" opacity=".13"/>
    <g transform="translate(382 157) rotate(-28)" stroke="#111935" strokeWidth="3">
      <circle r="28" fill="#ac8afb"/><path d="M-25 7 Q0 16 25 5 A26 26 0 0 1 -25 7" fill="#745ada" stroke="none"/>
      <path d="M-27 -5 C-96 14 96 14 27 -5 L28 1 C65 5 -65 5 -28 1Z" fill="#ffdc57"/>
    </g>
    {[[111,61,1],[356,44,.75],[320,190,.6],[76,164,.65],[425,84,.5],[175,26,.45]].map(([x,y,z]) =>
      <path key={x} transform={'translate('+x+' '+y+') scale('+z+')'} fill="#ffe677" d="M0 -16 Q2 -2 13 0 Q2 2 0 16 Q-2 2 -13 0 Q-2 -2 0 -16"/>)}
    <g className="deck-flight">
      <g transform="translate(242 105) rotate(39)" stroke="#111935" strokeWidth="3.5" strokeLinejoin="round">
        <path d="M-16 52 Q-32 89 -7 111 L0 145 Q34 87 15 52Z" fill="#ff7849"/>
        <path d="M-10 55 Q-12 78 2 106 Q15 74 9 54" fill="#ffe575" stroke="none"/>
        <path d="M-25 0 Q-61 9 -55 64 L-17 35 M25 0 Q61 9 55 64 L17 35" fill="#ffbb42"/>
        <path d="M-16 38 L-21 56 H21 L16 38" fill="#8f8bff"/>
        <path d="M-25 44 Q-53 -33 0 -96 Q53 -33 25 44Z" fill="#fffdf3"/>
        <path d="M0 -96 Q53 -33 25 44 H6 Q35 -34 0 -96" fill="#b5dcff" stroke="none"/>
        <path d="M-24 -56 Q-15 -80 0 -96 Q15 -80 24 -56 Q0 -64 -24 -56" fill="#ff7756"/>
        <circle cy="-15" r="22" fill="#ffce48"/><circle cy="-15" r="15" fill="#2d5796"/>
        <circle cx="-5" cy="-20" r="5" fill="#fff" stroke="none"/>
        <path d="M0 17 Q-14 41 0 73 Q14 41 0 17" fill="#ff8058"/>
      </g>
    </g>
  </svg>;
}

export function CoverArt({id}: {id:string}) {
  const letters: Record<string,string> = {english:'Aa',kazakh_lang:'Әә',russian_lang:'Яя',kazakh_literature:'Қ',russian_literature:'Р',reading_literacy:'А'};
  return <span className="deck-art"  aria-hidden="true">
    {id === 'math' ? <svg viewBox="0 0 120 110" stroke="#151934" strokeWidth="3" strokeLinejoin="round">
      <path d="M20 29 63 9 101 31 60 53Z" fill="#fffbed"/>
      <path d="M20 29 60 53 60 99 20 75Z" fill="#ff8c59"/>
      <path d="M60 53 101 31 101 77 60 99Z" fill="#9783ff"/>
      <path d="M63 10V55L22 75M63 55L101 77" strokeDasharray="4 5" fill="none" strokeWidth="2"/>
      <circle cx="60" cy="53" r="6" fill="#fff"/>
    </svg> : letters[id] ? <svg viewBox="0 0 120 110" stroke="#151934" strokeWidth="3" strokeLinejoin="round">
      <path d="M10 21 Q34 14 60 28 Q86 14 110 21 V93 Q86 87 60 100 Q34 87 10 93Z" fill="#907fff"/>
      <path d="M16 13 Q35 8 60 23 Q85 8 104 13 V84 Q85 79 60 92 Q35 79 16 84Z" fill="#fff8e7"/>
      <path d="M60 23 V92 M70 50H94 M70 61H90 M70 72H85" fill="none"/>
      <path d="M79 13V41L86 35L93 41V11Z" fill="#ff8158"/>
      <text x="38" y="61" fontSize="22" fontWeight="900" textAnchor="middle" fill="#191d37" stroke="none">{letters[id]}</text>
    </svg> : <SubjectIllustration subjectId={id} size={120}/>}
  </span>;
}
