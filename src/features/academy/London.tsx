import React from 'react';

const repeat = (n:number) => Array.from({length:n}, (_,i)=>i);
export function London(){
  return <svg className="sa-city" viewBox="0 0 640 360" aria-hidden="true">
    <defs>
      <linearGradient id="sa-sky" x2="0" y2="1">
        <stop stopColor="#6650b6"/><stop offset=".56" stopColor="#ff969c"/><stop offset="1" stopColor="#ffd184"/>
      </linearGradient>
      <linearGradient id="sa-river" x2="0" y2="1"><stop stopColor="#69c9e9"/><stop offset="1" stopColor="#385aa2"/></linearGradient>
      <pattern id="sa-windows" width="14" height="18" patternUnits="userSpaceOnUse"><rect width="6" height="10" x="3" y="5" fill="#ffc27b"/></pattern>
    </defs>
    <path fill="url(#sa-sky)" d="M0 0H640V360H0z"/>
    <circle cx="443" cy="141" r="113" fill="#ffe8a6" opacity=".26"/>
    <circle cx="443" cy="141" r="92" fill="#ffe4a2"/>
    {[[127,135],[234,74],[319,34],[586,103],[543,29],[297,168],[163,60]].map(([x,y],i)=>
      <path key={i} transform={'translate('+x+' '+y+') scale('+(i%2?.7:1)+')'} fill="#fff5ca" d="M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13"/>)}
    <g fill="#ffe1ca" opacity=".7">
      <path d="M640 149H495q4-15 28-14q23-29 58-4q38-12 59 3"/>
      <path d="M160 108H330q-7-13-33-11q-26-36-61-6q-25-7-38 10z"/>
      <path d="M335 177h129q-34-10-52-8q-14-23-40 0z"/>
    </g>
    <g stroke="#271f4b" fill="none" strokeWidth="3" strokeLinecap="round">
      <path d="M448 95q8-2 13 6q3-10 13-10M470 113q5 0 8 5q3-7 8-7M196 129q7-2 11 5q3-7 10-7"/>
    </g>
    <g className="sa-wheel" transform="translate(239 198)" stroke="#443565">
      <circle r="84" fill="none" strokeWidth="4"/><circle r="78" fill="none" strokeWidth="2"/>
      {repeat(24).map(i=><g key={i} transform={'rotate('+i*15+')'}>
        <path d="M0 0L0 -80" opacity=".65"/><rect x="-7" y="-90" rx="4" width="14" height="8" fill="#ffe6a9" strokeWidth="2"/>
      </g>)}
    </g>
    <path d="M215 281L239 198L271 281" fill="none" stroke="#362647" strokeWidth="7"/>
    <circle cx="239" cy="198" r="8" fill="#ffbb79" stroke="#352344" strokeWidth="4"/>
    <path fill="#805488" d="M0 238l125-12 17 9v-38h37v46h110v-29h22v-25h44v57h89v-38h38v27h28l28-112 10 91h22v-44h41v57h29v87H0Z"/>
    <g stroke="#241f44" strokeWidth="3" strokeLinejoin="round">
      <path fill="#413565" d="M0 297V260h87v-36h10v-19l12-25 10 25v19h10v42h23v-24h53v22h89v-42h17v-23h22v20h111v-14h18v17h124v-16h30v14h24v77Z"/>
      <path fill="url(#sa-windows)" stroke="none" d="M300 230H640V271H300ZM100 230h18v45h-18z"/>
      {repeat(12).map(i=><path key={i} transform={'translate('+(440+i*17)+' 222)'} d="M0 1L5 -20L10 1" fill="#33254d"/>)}
      <g transform="translate(364 0)">
        <path fill="#df8058" d="M0 280V97h69v183z"/>
        <path fill="#ffc36d" d="M0 280V97h52v183z"/>
        {repeat(5).map(i=><path key={i} d={'M'+(6+i*10)+' 170v105'} stroke="#9a4f4c" strokeWidth="5"/>)}
        <path fill="#493964" d="M-5 103L8 74L20 65L30 27L40 65L52 74L74 103Z"/>
        <path fill="#876190" d="M-5 103L8 74L20 65L30 27L29 66L39 75L55 103Z"/>
        <path d="M30 12V37M5 75H54M58 104V274" strokeWidth="4"/>
        <circle cx="30" cy="21" r="4" fill="#ffdc70"/>
        <path d="M-4 100H74V110H-4zM-4 157H74V166H-4z" fill="#ffe49b"/>
        <circle cx="26" cy="133" r="21" fill="#fff6d8"/>
        {repeat(12).map(i=><path key={i} transform={'translate(26 133) rotate('+i*30+')'} d="M0 -15v-3" strokeWidth="2"/>)}
        <path d="M15 127L26 133L32 121" fill="none" strokeLinecap="round"/>
      </g>
      <path fill="url(#sa-river)" d="M0 290H642V363H0z"/>
      {repeat(26).map(i=><path key={i} d={'M'+(i*137%630)+' '+(300+i*29%58)+'h'+(i%4*12+10)} stroke={i%2?'#ffe1b2':'#8ce4ed'} strokeLinecap="round"/>)}
      <path d="M0 281H646V330H620Q564 270 508 330H476Q420 270 364 330H332Q276 270 220 330H188Q132 270 76 330H0Z" fill="#274663"/>
      <path d="M0 280H642V292H0Z" fill="#78dfc7"/>
      {repeat(5).map(i=><g key={i} transform={'translate('+(194+144*i)+' 280)'}>
        <path d="M0 0V-39"/><path fill="#ffe279" d="M0-54l-7 8 3 11h8l3-11Z"/>
      </g>)}
      <g className="sa-bus" transform="translate(366 210)">
        <rect x="0" y="1" rx="9" width="136" height="61" fill="#f74454"/>
        <path d="M1 31H135M2 53H133" stroke="#ffb351"/>
        {repeat(5).map(i=><rect key={i} x={6+i*26} y="8" width="20" height="16" rx="3" fill={i%2?'#91deec':'#fff4bd'}/>)}
        {repeat(4).map(i=><rect key={i} x={6+i*26} y="36" width="20" height="12" rx="2" fill="#fff4bd"/>)}
        <path d="M112 61V35H135V59" fill="#6aa4cf"/>
        {[25,98].map(x=><g key={x}><circle cx={x} cy="61" r="10" fill="#221c42"/><circle cx={x} cy="61" r="4" fill="white"/></g>)}
      </g>
    </g>
  </svg>
}
