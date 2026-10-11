import {readFileSync,writeFileSync} from "node:fs";
import type {FactoryUnit} from "../server/contentFactory/types";
import {batchBCMediaCoverage} from "../src/features/historySources/batchBCMediaCoverage";
import assets from "../src/features/historySources/batchBCAssets.json";
const pins=JSON.parse(readFileSync("server/contentFactory/data/history-bc-supplemental-sources.json","utf8"));
const sources=JSON.parse(readFileSync("src/features/historySources/batchBCSources.json","utf8"));
const texts:Record<string,string>={
 medieval_traveller_accounts:"Рубрук XIII ғасырдың ортасында Мөңке ханға бара жатқан жолда Қойлыққа келген. ЮНЕСКО-ға ұсынылған сақталу есебінде оның қаланы сауда орталығы ретінде сипаттағаны келтіріледі. Бұл саяхатшының байқауы мен кейінгі археологиялық зерттеуді салыстыруға мысал береді. Бір қала туралы бақылауды бүкіл Жетісуға өзгеріссіз таратуға болмайды.",
 culture_13_15_comparison:"XIII–XV ғасыр мәдениетін бірнеше дерек арнасымен салыстырамыз. «Кодекс Куманикус» қыпшақ тіліндегі сөзді тілдік қатынас үшін түсіндіреді; ауызша мұра басқа берілу жолына ие. Отрар монетасының қазіргі фотосы заттай айғақпен жұмыс істеуге мүмкіндік береді. Сөздік пен монетаның қызметі бірдей емес; бір үлгі бүкіл дәуірдің мәдениетін толық ашпайды.",
 kazakh_sources_18:"XVIII ғасырды зерттеуде қазақтың ауызша мұрасы мен сырттан келген зерттеушілердің жазбалары салыстырылады. Н. Рычковтың 1771 жылғы сапары туралы күнделік 1772 жылы басылған; оқиға мерзімі мен басылым мерзімі бір ұғым емес. Паллас экспедициясы туралы мәлімет те автор мен маршрутты тексеруді қажет етеді. Мұндай жазбаны барлық қауымның ортақ пікірі немесе толық санақ деп қарастырмаймыз.",
};
const visualCases:Record<string,{prompt:string;answers:string[];feedback:string}>={
 medieval_traveller_accounts:{prompt:"Қолжазба суретінің ⓘ сипаттамасында XIV ғасырдың алғашқы үштен бірі, ал Рубрук сапары туралы деректе XIII ғасыр көрсетілген. Бұл айырмашылық нені білдіреді?",answers:["Қолжазба — сапар мәтінінің кейінгі көшірмесі; оның мерзімі сапар мерзімін өзгертпейді.","Сапар қолжазба көшірілген XIV ғасырда ғана өткен.","Екі мерзім сәйкес болмағандықтан, қолжазбада сапар туралы мәтін жоқ."],feedback:"Нысан: Parker Library MS 66A, 67r. Көшірменің жасалған кезеңі мен мәтінде сипатталған оқиғаның кезеңін бөлек тіркейміз. Миниатюраны дәл портрет деп қабылдамаймыз."},
 culture_13_15_comparison:{prompt:"Көрсетілген титулдағы MDCCCLXXX — 1880. Монета сипаттамасы затты 1258–1259 жылдарға жатқызады. Қай сәйкестік дұрыс?",answers:["1880 — ғылыми басылымның жылы; 1258–1259 — монетаға берілген дата; екеуі бір оқиғаның екі фотосы емес.","1880 — монета соғылған жыл; 1258–1259 — кітаптың басылған жылдары.","Екі дата да қазіргі фотосуреттер түсірілген жылдарды білдіреді."],feedback:"Титул — ортағасырлық сөздіктің 1880 жылғы басылымы; монета — басқа заттай айғақ. Монетаның датасы файл сипаттамасына сүйенеді, музейлік тіркеу бұл жерде расталмаған."},
 kazakh_sources_18:{prompt:"Титулдан Н. Рычковтың есімі, 1771 жылғы сапар және 1772 жылғы басылым ажыратылады. Қай каталог жазбасы оларды дұрыс сақтайды?",answers:["Автор: Н. Рычков; сипатталған сапар: 1771; басылым: 1772.","Автор: П. Рычков; сипатталған сапар: 1772; басылым: 1771.","Автор: Н. Рычков; сапар мен басылымның екеуі де 1772."],feedback:"Бұл титул Н. Рычковтың еңбегіне жатады. Сапар мерзімін басылым мерзіміне ауыстыруға және әкесі П. Рычковпен шатастыруға болмайды."},
};
const chronologyCases:Record<string,{prompt:string;order:string;foils:string[];feedback:string}>={
 medieval_traveller_accounts:{prompt:"Уақыт белгілері: Рубрук сапары — XIII ғасыр; MS 66A көшірмесі — XIV ғасырдың басы; ЮНЕСКО сақталу есебі — 2020. Ертеректен кейінгіге қарай дұрыс рет қайсы?",order:"Рубрук сапары → MS 66A көшірмесі → ЮНЕСКО есебі",foils:["MS 66A көшірмесі → Рубрук сапары → ЮНЕСКО есебі","Рубрук сапары → ЮНЕСКО есебі → MS 66A көшірмесі"],feedback:"XIII ғасыр сапары XIV ғасырдағы көшірмеден бұрын; 2020 жылғы есеп екеуінен де кейін. Оқиға, мәтін көшірмесі және қазіргі зерттеу — бөлек уақыт қабаттары."},
 culture_13_15_comparison:{prompt:"Берілген деректер: монета — 1258–1259 жылдарға жатқызылған; «Кодекс Куманикус» мәтіні — ортағасырлық; ғылыми басылым титулы — 1880; монета фотосы — 2023. Мерзімі санмен көрсетілген үш нысанды ертеректен кейінгіге қарай ретте.",order:"Монета → 1880 жылғы титул → 2023 жылғы фото",foils:["1880 жылғы титул → монета → 2023 жылғы фото","Монета → 2023 жылғы фото → 1880 жылғы титул"],feedback:"Заттың датасы, ғылыми басылымның датасы және фотосуреттің датасы бөлек. Мәтінге мұнда нақты жасалған жыл берілмегендіктен, оны сұралған үш нысанның қатарына қоспаймыз."},
 kazakh_sources_18:{prompt:"Н. Рычковтың еңбегіне қатысты үш қадам: 1771 жылғы сапар; 1772 жылғы басылым; осы титулдың қазіргі цифрлық көшірмесі. Ертеректен кейінгіге қарай дұрыс рет қайсы?",order:"1771 жылғы сапар → 1772 жылғы басылым → қазіргі цифрлық көшірме",foils:["1772 жылғы басылым → 1771 жылғы сапар → қазіргі цифрлық көшірме","1771 жылғы сапар → қазіргі цифрлық көшірме → 1772 жылғы басылым"],feedback:"Басылым сапардан кейін шыққан. Цифрлық көшірме кітаптың жасалған жылын өзгертпейді. Н. Рычков пен П. Рычковтың еңбектері бір авторлық мәтін емес."},
};
for(const p of pins){const s=sources[`bc_${p.scope}`];s.supportingSources=[{title:p.title,url:p.url+(p.scope==="medieval_traveller_accounts"?"#page=144":""),locator:p.locator,sha256:p.sha256,retrievedAt:p.retrievedAt}];if(p.scope==="karakhan_governance"){s.pages="123-125, 131";s.title="Қазақстан тарихы, Мектеп, 2010 · 123–125, 131 бет";s.supportingSources.push({title:"Қазақстан тарихы: шартты жер иелігінің анықтамасы",url:s.url.replace(/#page=\d+/,"#page=131"),locator:"131 бет, «Мұндай жүйе бұрынғы Қарахан әулеті дәуірінде икта» сөйлемі",sha256:s.sha256,retrievedAt:s.retrievedAt});}}
for(const batch of ["b","c"]){
 const path=`server/contentFactory/data/history-batch-${batch}.json`;
 const units:FactoryUnit[]=JSON.parse(readFileSync(path,"utf8"));
 for(const u of units){
  const slug=u.skillId.split("/").at(-1)!,pin=pins.find((p:any)=>p.scope===slug);
  if(!pin)continue;
  const url=pin.url+(slug==="medieval_traveller_accounts"?"#page=144":"");
  if(!u.provenance.sourceReferences.includes(url)){u.provenance.sourceReferences.push(url);u.revision+=1;u.updatedAt=new Date().toISOString();}
  if(slug==="karakhan_governance"){
   const bookPage=sources.bc_karakhan_governance.url.replace(/#page=\d+/,"#page=131");
   if(!u.provenance.sourceReferences.includes(bookPage)){u.provenance.sourceReferences.push(bookPage);u.revision+=1;u.updatedAt=new Date().toISOString();}
   if(u.payload.body?.includes("Оқулықтағы 123-125 беттермен")){u.payload.body=u.payload.body.replace("Оқулықтағы 123-125 беттермен","Оқулықтағы 123–125, 131 беттермен");u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
  for(const assetId of batchBCMediaCoverage[slug]??[]){const asset=assets.find(a=>a.id===assetId);if(asset&&!u.provenance.sourceReferences.includes(asset.sourcePage)){u.provenance.sourceReferences.push(asset.sourcePage);u.revision+=1;u.updatedAt=new Date().toISOString();}}
  if(texts[slug]&&u.learningAction==="learn"){
   const body=texts[slug]+(u.payload.ancientVisual?"\n\nКөрсетілген визуалдың түрі мен шектеуін ⓘ белгісінен қара. Бастапқы дерек пен кейінгі түсіндіруді ажырат.":"");
   if(u.payload.body!==body){u.payload.body=body;u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
  if(visualCases[slug]&&u.payload.historyStage==="MAP/VISUAL"){
   const v=visualCases[slug],patch={prompt:v.prompt,body:v.prompt,options:v.answers.map((text,i)=>({id:`choice_${i}`,text})),correctAnswerIds:["choice_0"],feedback:v.feedback};
   if(u.payload.prompt!==v.prompt){Object.assign(u.payload,patch);u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
  if(chronologyCases[slug]&&u.payload.historyStage==="APPLY"&&u.proofType==="chronology"){
   const c=chronologyCases[slug],patch={prompt:c.prompt,body:c.prompt,options:[c.order,...c.foils].map((text,i)=>({id:`choice_${i}`,text})),correctAnswerIds:["choice_0"],feedback:c.feedback};
   if(u.payload.prompt!==c.prompt){Object.assign(u.payload,patch);u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
  if(slug==="medieval_traveller_accounts"&&u.payload.historyStage==="APPLY"&&u.proofType!=="chronology"){
   const prompt="Оқу каталогында мәтін сапар бағыты мен автордың жолда көргендері бойынша құрылған. Мұндай мәтіннің түрі қайсы?";
   const patch={prompt,body:prompt,options:[{id:"choice_0",text:"Саяхат жазбасы"},{id:"choice_1",text:"Салық жинаудың есебі"},{id:"choice_2",text:"Заң баптарының жинағы"}],correctAnswerIds:["choice_0"],feedback:"Мәтін сапар мен бақылауды ұйымдастырады. Автор бір мезетте елші де болуы мүмкін; мәтіннің түрін адамның жалғыз қызметімен шатастырмаймыз."};
   if(u.payload.prompt!==prompt){Object.assign(u.payload,patch);u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
  if(slug==="medieval_traveller_accounts"&&u.learningAction==="recall"){
   const prompt="ЮНЕСКО есебінде XIII ғасыр ортасында Қойлықты сипаттаған саяхатшы кім деп аталады?";
   if(u.payload.prompt!==prompt){Object.assign(u.payload,{prompt,body:prompt,acceptedAnswers:["Рубрук","Вильгельм Рубрук","Гильом де Рубрук"],feedback:"Есеп Рубруктың Қойлыққа Мөңке ханға бара жатқан жолда келгенін келтіреді. Оның байқауы мен кейінгі археологиялық зерттеу бөлек деректер."});u.revision+=1;u.updatedAt=new Date().toISOString();}
  }
 }
 writeFileSync(path,JSON.stringify(units,null,2)+"\n");
}
writeFileSync("src/features/historySources/batchBCSources.json",JSON.stringify(sources,null,2)+"\n");
console.log("Added precise supplemental locators and specific LEARN cases in three existing packs; no roster or publication change");
