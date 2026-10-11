"""Pin retrieved reference bytes outside the repository; no copyrighted PDF redistribution."""
import hashlib, json, urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cache=root.parents[1]/"outputs/history-bc/supplemental"
cache.mkdir(parents=True,exist_ok=True)
specs=[
 ("karakhan_governance","https://e-history.kz/ru/history-of-kazakhstan/show/9092","karakhan-landholding.html","Qazaqstan Tarihy: Формы землевладения", "Paragraphs beginning «Ханы давали» and «Содержание икты»; definition and restrictions only, not the adjacent disputed end-date",["Иқта белгілі аумақтағы тұрғындардан салық алу құқығымен байланысты.","Құқық шартты иелік ретінде шектелген; қазіргі шексіз жеке меншікпен тең емес.","Әскери қызметке қатысты иқта түрлері аталады."]),
 ("medieval_traveller_accounts","https://whc.unesco.org/document/180694","unesco-silk-roads-2020.pdf","UNESCO World Heritage: joint State of Conservation report, 2020", "PDF page 144 (printed page 135), Kayalyk heritage impact report: description of site", ["XIII ғасыр ортасында Рубрук Қойлыққа Мөңке ханға бара жатқан жолында келген.","Есеп оның қаланы сауда орталығы ретінде сипаттағанын келтіреді.","Археологиялық зерттеу есепте бөлек айғақ ретінде қаралады."]),
 ("culture_13_15_comparison","https://e-history.kz/media/scorm/88/text/text.htm","culture-14-15.html","Qazaqstan Tarihy: Культура Казахстана в XIV–XV веках", "Sections: Материальная культура; Духовная культура; paragraph beginning «В XIV-XV веках наряду с устной литературой»",["Материалдық мәдениет пен рухани мәдениет бөлек талданады.","Қыпшақ тілінің сөздігі Кодекс Куманикус тілдік қатынасқа арналған.","Жазба әдебиет пен ауызша мұра қатар қаралады."]),
 ("kazakh_sources_18","https://e-history.kz/ru/kazakhstanika/show/10544","research-18-context.html","Qazaqstan Tarihy: Наука и просвещение Казахстана в XIX веке — XVIII-century introductory paragraphs only", "Introductory paragraphs beginning «В 1769 г.» and «Позднее вышел его труд»; XIX-century sections excluded",["Паллас экспедициясының 1769 жылғы қызметі аталады.","Н. Рычковтың 1771 жылғы сапар күнделігі 1772 жылы басылғаны берілген.","Автор, сапар мерзімі және басылым мерзімі ажыратылуы керек."]),
]
records=[]
for slug,url,name,title,locator,claims in specs:
 path=cache/name
 if not path.exists():
  path.write_bytes(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"UBTSquadHistory/1.0 source verification"}),timeout=90).read())
 data=path.read_bytes()
 records.append(dict(scope=slug,url=url,title=title,locator=locator,sha256=hashlib.sha256(data).hexdigest(),retrievedAt="2026-10-11",reuse="reference_only",verifiedClaims=[dict(claim=c,source=url+("#page=144" if name.endswith(".pdf") else ""),locator=locator,review="Codex reviewed source passage; not a complete unit audit") for c in claims],excludedClaims=["Exact population or army counts","Uniform change across all regions","Unverified genealogy","XIX-century expansion outside Batch C"] ))
(root/"server/contentFactory/data/history-bc-supplemental-sources.json").write_text(json.dumps(records,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
print("Pinned",len(records),"sources and",sum(len(r["verifiedClaims"]) for r in records),"explicit claims; complete batch audit not granted")
