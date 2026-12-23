import { apiFetch } from '../../lib/apiFetch';
import type { Explain } from './Practice';

export const explainMistake: Explain = async input => {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),18000);
  try {
    const response=await apiFetch('/api/ai/tutor',{
      method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
      body:JSON.stringify({...input, mode:'explain'})
    });
    if(!response.ok) throw new Error('Tutor unavailable');
    const {message}=await response.json();
    if(typeof message!=='string' || !message.trim()) throw new Error('Empty tutor response');
    return message;
  } finally {clearTimeout(timeout)}
};
