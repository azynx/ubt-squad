import React from 'react';

// Original code-native faces retain the existing KAI amber / ARIA cyan identity.
export function BridgePortrait({id,emotion}:{id:'kai'|'aria';emotion:string}) {
  const urgent=['urgent','shouting','worried'].includes(emotion);
  return <svg className={`fb-portrait fb-portrait-${emotion}`} viewBox="0 0 80 100" role="img" aria-label={`${id.toUpperCase()} · ${emotion}`} style={{color:id==='kai'?'#ffc280':'#80eee8'}}>
    <path d="M6 100V81Q10 66 29 65V56H51V65Q70 66 74 81V100" fill="currentColor" opacity=".25"/>
    <path d="M21 27Q20 13 40 13Q60 13 59 27L57 49Q51 65 40 65Q29 65 23 49Z" fill="#192b36" stroke="currentColor" strokeWidth="1.5"/>
    <path d={id==='kai'?'M19 30L19 17L28 9L42 7L60 17L62 30L48 23L37 26L28 22Z':'M17 48V22L26 10L40 5L56 14L63 28V56L57 50L55 25L40 17L25 27L23 52Z'} fill="currentColor" opacity=".7"/>
    <path d={urgent?'M27 33L35 37M45 37L53 33':'M27 34L35 33M45 33L53 34'} stroke="currentColor" strokeWidth="2"/>
    <path d="M28 40H34M46 40H52" stroke="currentColor" strokeWidth="2.5"/>
    {emotion==='shouting'?<ellipse cx="40" cy="54" rx="5" ry="6" fill="currentColor"/>:<path d={urgent?'M34 56Q40 50 46 56':emotion==='calm'?'M34 52Q40 57 46 52':'M35 54H45'} stroke="currentColor" strokeWidth="1.7" fill="none"/>}
    <path d="M27 71L40 80L53 71M40 80V99" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    {id==='aria'&&<path d="M14 28H22M59 28H67M16 29V42H22" stroke="currentColor" fill="none"/>}
  </svg>;
}
