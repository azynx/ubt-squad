import React from 'react';
import {London} from './London';
import type {World} from './journeys';

const range=(n:number)=>Array.from({length:n},(_,i)=>i);
export function Scene({world}:{world:World}){
 if(world==='ielts')return <London/>;

 return <svg viewBox="0 0 640 360" aria-hidden="true" className="sa-city">
  <defs>
   <linearGradient id="sa-horizon" x2="0" y2="1">
    <stop stopColor={'#246ab1'}/><stop offset=".62" stopColor={'#8ad4ed'}/><stop offset="1" stopColor="#ffe9bd"/>
   </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#sa-horizon)"/>
  <circle cx={465} cy="125" r="101" fill="#fff2cd" opacity=".23"/>
  <circle cx={465} cy="125" r="77" fill="#ffe589"/>
  <g className="sa-cloud" fill="#fff5e1" opacity=".85">
   <path d="M95 120q10-14 41-14q18-42 61-9q39-5 52 23Z"/>
   <path d="M433 79q10-12 36-13q41-44 84-2q28-1 46 15Z"/>
  </g>
  <g stroke="#192c4d" fill="none" strokeWidth="3" strokeLinecap="round"><path d="M201 52q12-4 17 5q5-12 17-12M239 70q6-3 12 3q2-7 9-7M552 122q9-4 14 5q6-11 14-9"/></g>
  <g stroke="#1a2545" strokeWidth="3" strokeLinejoin="round">
    <path fill="#376397" d="M0 290V201H72V171H149V214H177V158H251V210H515V170H560V134H611V195H640V290Z"/>
    <path fill="#b65350" d="M116 185H640V291H116Z"/>
    <path fill="#354673" d="M104 185l33-44h458l53 44Z"/>
    {range(14).map(i=><g key={i} transform={'translate('+(133+36*i)+' 197)'}>
      <path d="M0 27V8a9 9 0 0 1 18 0v19ZM0 75V56a9 9 0 0 1 18 0v19Z" fill="#ffe399"/>
    </g>)}
    <g transform="translate(362 0)">
      <path fill="#ffd479" d="M0 84V15l48 12-48 14"/>
      <path fill="#ffd9a0" d="M-42 166V92h84v74Z"/>
      <path fill="#3b5374" d="M-52 95Q-42 52 0 46Q42 52 52 95Z"/>
      <path d="M-24 95Q-21 54 0 46Q21 54 24 95M0 46V95" fill="none"/>
      <path d="M-37 137v-30h14v30m46 0v-30h14v30M-8 137v-30h16v30" fill="#3c4467"/>
      <path d="M-100 181H100V289H-100Z" fill="#a04a47"/>
      <path d="M-22 283v-43a22 22 0 0 1 44 0v43" fill="#203049"/>
      {[-94,-64,-36,36,64,94].map(x=><g key={x} transform={'translate('+x+' 190)'}>
        <path d="M-7 0H7L10 94H-10Z" fill="#fff2cd"/><path d="M-11 4H11V14H-11Z" fill="#ffc67b"/>
      </g>)}
      <path d="M-121 192L0 130L121 192Z" fill="#ffdc9c"/>
      <path d="M-99 187L0 139L99 187Z" fill="#ae5145"/>
      <circle cy="166" r="14" fill="#ffde6f"/>
      <path d="M-115 283H115V291H-115ZM-126 291H126V300H-126Z" fill="#ffdfad"/>
    </g>
    <path fill="#52ad87" d="M0 290H640V360H0Z"/>
    <path fill="#ffce8e" d="M235 302H489L567 362H140Z"/>
    {[142,212,538,610].map((x,i)=><g key={x} transform={'translate('+x+' '+(282+(i%2)*32)+')'}>
      <path d="M-12-26Q-61-23-43-76Q-36-106-14-104Q6-141 33-101Q73-52 32-31Q9-22-12-26Z" fill={i%2?'#ef8745':'#ffd657'}/>
      <path d="M0 0V-79M0-47L22-70M0-38L-23-62" strokeWidth="6"/>
    </g>)}
    <g className="sa-paperplane" transform="translate(392 310) rotate(-12)" fill="#fff4ce"><path d="M0 0L116-19L42 30L33 10Z"/><path d="M33 10L116-19L43 17L34 32Z" fill="#91cde8"/></g>
  </g>
 </svg>
}

export function Guide({world}:{world:World}){
 const color={ielts:'#ff97b5',sat:'#82cdff'}[world];
 return <svg className="sa-guide" viewBox="0 0 90 86" width="80" aria-hidden="true">
  <g stroke="#18203b" strokeWidth="3" strokeLinejoin="round">
    <path d="M13 48Q5 13 10 11L30 21Q45 16 60 21L81 11Q83 25 77 48Q84 80 45 79Q5 80 13 48Z" fill={color}/>
    {[29,61].map(x=><g key={x}><circle cx={x} cy="41" r="16" fill="#fffaec"/><circle cx={x+3} cy="41" r="5" fill="#18203b"/></g>)}
    <path d="M38 51L45 62L52 51Z" fill="#ffb958"/>
    <path d="M17 64Q45 78 73 64L71 75Q45 88 18 75Z" fill="#ffce53"/>
    <path d="M15 15L45 4L75 15L45 24Z" fill="#3d3c75"/><path d="M69 16V31" stroke="#e69822"/>
  </g>
 </svg>
}
