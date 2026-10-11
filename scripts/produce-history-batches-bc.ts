import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { HISTORY_BATCH_B_DEFINITIONS, HISTORY_BATCH_C_DEFINITIONS, historyBCSkillId } from "../src/curriculum/historyBatchBC";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { specification } from "../src/curriculum/catalog";
import { draftUnit } from "../server/contentFactory/workflow";
import type { UnitContent } from "../src/features/subjectHub/types";

/** Deterministic materialization of repository-authored packets. Never grants an audit, approval or publication. */
const at = "2026-10-11T12:00:00Z";
const textbook = "https://e-history.kz/storage/upload/library_kk_files/iblock/f23/f2310f0d5a63c06ed525ec0c86812669.pdf";
const textbookHash = "0df74ecf4c47c5f7546a8884081867be3d100f13b8826cd25777a66737ec7f8c";
const rows = readFileSync("server/contentFactory/data/history-bc-authoring.txt", "utf8").split(/\r?\n/).filter(l=>l && !l.startsWith("#"));
const input = rows.map(line=> {
  const fields=line.split("|");
  if(fields.length!==9) throw Error("Expected nine authored fields: "+fields[0]);
  const [slug,pages,focus,evidence,order,cause,limit,recall,accepted]=fields;
  const nodes=evidence.replace(/\.$/,"").split("; ").map(p=>{const [label,...rest]=p.split(" — ");return {label,detail:rest.join(" — ")};});
  if(nodes.length!==3 || nodes.some(n=>!n.detail)) throw Error("Expected three substantive evidence panels: "+slug);
  const sequence=order.split(" → "), causal=cause.split(" → ");
  if(sequence.length!==3||causal.length!==3) throw Error("Sequence must have three authored steps: "+slug);
  return {slug,pages,focus,evidence,sequence,causal,limit,recall,accepted:accepted.split(";"),nodes};
});
const definitions=[...HISTORY_BATCH_B_DEFINITIONS,...HISTORY_BATCH_C_DEFINITIONS];
if(input.length!==definitions.length || new Set(input.map(p=>p.slug)).size!==input.length || input.some(p=>!definitions.some(d=>d.id===p.slug))) throw Error("Authored roster does not equal B/C curriculum");
const sources:Record<string,unknown>={}, diagrams:Record<string,unknown>={};
const spec=specification("history@2026")!;
for (const batch of ["B","C"] as const) {
  const defs=definitions.filter(d=>d.batch===batch);
  const units=defs.flatMap((d,packIndex)=> {
    const p=input.find(p=>p.slug===d.id)!;
    const sourceId="bc_"+d.id;
    sources[sourceId]={title:`Қазақстан тарихы, Ә. Төлеубаев және т.б., Мектеп, 2010 · ${p.pages} бет`,url:textbook+"#page="+p.pages.split(/[-,]/)[0],retrievedAt:"2026-10-11",mediaReuse:"reference_only",sha256:textbookHash,pages:p.pages,scope:d.id};
    // These are clearly labelled original study representations, not claimed photographs or facsimiles.
    diagrams[d.id]={kind:"history_evidence",panels:p.nodes,sequence:p.sequence,causal:p.causal,limit:p.limit,requestedVisuals:d.visualRequirements};
    const topic=spec.sections.flatMap(s=>s.topics).find(t=>t.officialCode===d.topic)!;
    return historyPackSlots(d).map((slot,i)=> {
      const payload:UnitContent={title:`${d.name.kk} · ${slot.stage} · ${i+1}`,body:"",historyStage:slot.stage,sourceReferences:[sourceId]};
      const chain=(steps:string[])=>steps.join(" → ");
      const alternatives=(steps:string[])=>[chain(steps),chain([...steps].reverse()),chain([steps[1],steps[0],steps[2]])];
      let choices:string[]|undefined;
      if(slot.action==="learn") payload.body=i===0?p.focus:`${p.evidence}\n\n${p.limit}\n\nБұл — тақырыпты түсіндіретін оқу сызбасы. Түпнұсқа дерек емес. Оқулықтағы ${p.pages} беттермен салыстыр.`;
      else if(slot.stage==="RECALL") Object.assign(payload,{prompt:p.recall,acceptedAnswers:p.accepted,feedback:p.focus});
      else if(slot.proofType==="chronology") {
        payload.prompt=`${d.name.kk}: уақыт не үдеріс реті дұрыс сақталған қатарды таңда.`;
        choices=alternatives(p.sequence);payload.feedback=`Дұрыс рет: ${chain(p.sequence)}. ${p.focus}`;
      } else if(slot.stage==="CAUSE-EFFECT") {
        payload.prompt=`${d.name.kk}: алғышарттан салдарға өтетін байланысты көрсет.`;
        choices=alternatives(p.causal);payload.feedback=`Байланыс: ${chain(p.causal)}. Себеп пен салдарды кері алмастырма. ${p.limit}`;
      } else if(slot.stage==="MAP/VISUAL") {
        payload.prompt=`${d.name.kk}: сызбадағы үш нысанның қызметі не кеңістіктік байланысы дұрыс сәйкестенген қатар қайсы?`;
        const associations=(shift:number)=>p.nodes.map((n,j)=>`${n.label} — ${p.nodes[(j+shift)%3].detail}`).join("; ");
        choices=[associations(0),associations(1),associations(2)];payload.feedback=`Сәйкестік: ${p.evidence} ${p.limit}`;
      } else if(slot.stage==="TRANSFER") {
        payload.prompt=`${d.name.kk}: зерттеуші осы оқу сызбасын жаңа тарихи қорытындыға пайдаланбақ. Дәлелдің шегін сақтайтын ұстаным қайсы?`;
        if(slot.difficulty==="hard") {
          payload.prompt=`${d.name.kk}: екінші дерек алғашқы сызбаға толық сәйкес келмесе, қорытындыны қалай тексерген дұрыс?`;
          choices=[`${p.limit} Авторды, мерзімді және мазмұнды салыстыру қажет.`,`${p.nodes[0].label} туралы бірінші сызба жеткілікті: кейінгі деректің авторы мен мерзімін тексермей алып тастау керек.`,`${p.nodes[1].label} көрсетілген кез келген кейінгі мәтін алғашқы деректің орнына толық жарайды; олардың кезеңін салыстыру қажет емес.`];
        } else choices=[p.limit,`${p.nodes[0].label} сызбада аталғандықтан, тек осы сызба оның бүкіл тарихын толық әрі дәл қалпына келтіруге жеткілікті.`,`${p.nodes[1].label} туралы бір мәліметті тақырыптағы барлық топ пен барлық кезеңге өзгеріссіз қолдануға болады.`];
        payload.feedback=p.limit;
      } else if(slot.stage==="CHALLENGE") {
        payload.prompt=`${d.name.kk}: тарихи рет пен дерек шегін бірге сақтайтын қорытындыны таңда.`;
        choices=[`${chain(p.sequence)}. ${p.limit}`,`${chain([...p.sequence].reverse())}. ${p.limit}`,`${chain([p.sequence[1],p.sequence[0],p.sequence[2]])}. Бұл қатар барлық өңірде бір мезетте өзгеріссіз орындалды.`];
        payload.feedback=`${p.focus} ${p.limit}`;
      } else {
        payload.prompt=p.recall;
        const answer=p.accepted[0];
        // Candidate foils stay within the same answer class; curated below instead of unrelated modern distractors.
        const pools=[['Суяб','Сығанақ','Янгикент','Баласағұн'],['Бумын','Есенбұға','Әбілқайыр','Қасым','Хақназар','Тәуекел','Жәңгір','Тәуке','Жәнібек','Баласағұни','Дулати'],['Жетісу','Ертіс','Батыс Жетісу'],['ұлыс','құрылтай','қаған','хан','жабғу','иқта'],['материалдық мәдениет','рухани мәдениет','қолданбалы өнер','ауыз әдебиеті','жырау','күй'],['сауда','қолөнер','жайлау','суару'],['Атлах','Орбұлақ'],['Қасым ханның қасқа жолы','Есім ханның ескі жолы','Жеті жарғы'],['этноним','этногенез','сабақтастық','бірігу','ішкі саясат','сыртқы саясат','дипломатия']];
        pools.push(['Атлах','Орбұлақ','Отырар қорғанысы'],['Керей мен Жәнібек','Қасым мен Хақназар','Бумын мен Істеми'],
          ['Жетісу','Ертіс','Батыс Жетісу','Сырдария','Еділ–Жайық'],['найман','керейіт','жалайыр'],
          ['Жошы','Шағатай','Үгедей'],['Төле','Қазыбек','Әйтеке'],['Құл-Мұхаммед','Ораз-Мұхаммед','Қадырғали Жалайыри'],
          ['Әмір Темір','Тоқтамыс','Ұрыс хан'],['Ноғай Ордасы','Ақ Орда','Моғолстан'],
          ['Орхон–Енисей','араб жазуы','ұйғыр жазуы'],['ислам','буддизм','христиандық'],
          ['саяхатшы','елші','жылнамашы'],['он оқ','құрылтай','ұлыс'],['ерте орта ғасырлар','дамыған орта ғасырлар','кейінгі орта ғасырлар'],
          ['базар','шеберхана','қыстау'],['шеберхана','базар','жайлау'],['киіз үй','мешіт','шеберхана'],
          ['тарихи дерек','тарихи болжам','тарихи қорытынды'],['Ұлы Жібек жолы','Дешті Қыпшақ','Мәуереннахр'],
          ['Дешті Қыпшақ','Мәуереннахр','Моғолстан'],['батыр','би','сұлтан'],['Сатұқ','Сұлу','Үшлік'],
          ['айырбас','алым','қолөнер'],['Отырар','Сығанақ','Суяб'],['Жүсіп Баласағұни','Махмұд Қашғари','Әл-Фараби']);
        const pool=pools.find(pool=>pool.includes(answer)&&pool.filter(s=>!p.accepted.includes(s)).length>=2);
        if(!pool) throw Error('Missing curated distractor class: '+d.id+' / '+answer);
        const foils=pool.filter(s=>!p.accepted.some(a=>a.toLocaleLowerCase()===s.toLocaleLowerCase()));
        choices=[answer,...[...new Set(foils)].slice(0,2)];
        payload.feedback=p.focus;
      }
      if(choices) {
        if(choices.length!==3||new Set(choices).size!==3) throw Error("Ambiguous choice inventory: "+d.id+"/"+i);
        const rotation=(packIndex+i)%3;
        const options=[...choices.slice(rotation),...choices.slice(0,rotation)].map((text,j)=>({id:"choice_"+j,text}));
        Object.assign(payload,{options,correctAnswerIds:["choice_"+((3-rotation)%3)]});
      }
      if(slot.action!=="learn") payload.body=payload.prompt!;
      if(slot.requiresVisual) payload.ancientVisual={kind:"squad_educational",diagramId:d.id};
      const u=draftUnit({subjectId:"history",specId:spec.id,officialSectionId:topic.sectionId,officialTopicId:topic.id,skillId:historyBCSkillId(d.id),learningAction:slot.action,recipeAction:slot.recipeAction,proofType:slot.proofType,difficulty:slot.difficulty,questionFormat:"single_choice",language:"kk",contentType:slot.action==="learn"?(i===0?"explanation":"example"):slot.action==="recall"?"short_answer":"single_select"},{payload},`cf_history_${batch.toLowerCase()}_${d.id}_${i+1}`,at,`history_${batch.toLowerCase()}_${d.id}_${i+1}`,"repository-original-history-bc-v1");
      u.sourceType="authored";
      u.provenance={origin:"Repository-authored Kazakh packet; deterministic materialization; editorial audit is a separate gate",sourceReferences:[textbook+"#page="+p.pages.split(/[-,]/)[0]],copyright:"Original SQUAD wording and labelled educational schematics. Reference textbook is not redistributed; no source media reused."};
      return u;
    });
  });
  const lower=batch.toLowerCase();
  if(units.length!==(batch==="B"?355:318))throw Error("Profile inventory drift: "+batch);
  const manifestPath=`server/contentFactory/batch-manifests/history-${lower}.json`;
  if(existsSync(manifestPath)) {
    const frozen=JSON.parse(readFileSync(manifestPath,"utf8"));
    if(JSON.stringify(frozen.requiredUnitIds)!==JSON.stringify(units.map(u=>u.id).sort())||JSON.stringify(frozen.requiredSkillIds)!==JSON.stringify(defs.map(d=>historyBCSkillId(d.id)).sort()))
      throw Error(`Frozen ${batch} roster changed: requires explicit curriculum/version migration and a fresh audit`);
  }
  writeFileSync(`server/contentFactory/data/history-batch-${lower}.json`,JSON.stringify(units,null,2)+"\n");
  writeFileSync(`server/contentFactory/batch-manifests/history-${lower}.json`,JSON.stringify({schemaVersion:1,key:`history-${lower}`,subjectId:"history",batchId:batch,language:"kk",requiredUnitIds:units.map(u=>u.id).sort(),requiredSkillIds:defs.map(d=>historyBCSkillId(d.id)).sort(),unitsFile:`server/contentFactory/data/history-batch-${lower}.json`,auditFile:`server/contentFactory/data/history-batch-${lower}-audit.json`,auditMapping:{unitsField:"units",blockersField:"unresolvedBlockers",dateField:"reviewedAt"}},null,2)+"\n");
  mkdirSync(`docs/content-factory/history-batch-${lower}`,{recursive:true});
  console.log(`${batch}: ${defs.length} skills, ${units.length} private units, ${units.filter(u=>u.payload.ancientVisual).length} educational diagrams. No audit/approval created.`);
}
writeFileSync("src/features/historySources/batchBCSources.json",JSON.stringify(sources,null,2)+"\n");
writeFileSync("src/features/historySources/batchBCDiagrams.json",JSON.stringify(diagrams,null,2)+"\n");
writeFileSync("server/contentFactory/data/history-bc-source-ledger.json",JSON.stringify({textbook:{url:textbook,sha256:textbookHash,authors:"Ә. Төлеубаев, Ж. Қасымбаев, М. Қойгелдиев, Е. Қалиева, Т. Далаева",publisher:"Мектеп",edition:"2010, second edition",retrievedAt:"2026-10-11",reuse:"reference_only"},authoringSha256:createHash("sha256").update(readFileSync("server/contentFactory/data/history-bc-authoring.txt")).digest("hex"),packets:input},null,2)+"\n");
