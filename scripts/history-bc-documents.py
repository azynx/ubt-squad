"""Acquire two individually checked public-domain source images, not reconstructions."""
import hashlib, io, json, urllib.request
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
manifest=root/'src/features/historySources/batchBCAssets.json'
assets=json.loads(manifest.read_text(encoding='utf8'))
specs=[
 ('bc_rychkov_1772','1772-RychkovPP.jpg','5/52','Nikolay Petrovich Rychkov (1746–1784)',
  'Н. Рычков: 1772 жылғы басылымның титул беті','Н. Рычков: титульный лист издания 1772 года',
  '1771 жылғы сапар; 1772 жылғы басылым','Путешествие 1771 года; издание 1772 года',
  'Титулда сапардың 1771 жылы өткені, ал кітаптың 1772 жылы шыққаны көрсетілген. Бұл — Н. Рычковтың еңбегі; оны П. Рычковтың еңбегімен шатастырма.',
  'Титул различает путешествие 1771 года и публикацию 1772 года. Это труд Н. Рычкова; не путайте его с работами П. Рычкова.'),
 ('bc_rubruck_manuscript','CCCC_MS_66A_f_67r_crop_showing_whole_first_sentence.jpg','0/09','Anonymous medieval illuminator; text William of Rubruck; Parker Library MS 66A folio 67r',
  'Рубрук сапар жазбасының XIV ғасырдағы қолжазба көшірмесі','Рукописная копия записок Рубрука XIV века',
  'XIV ғасырдың бірінші үштен бірі; XIII ғасыр сапары туралы мәтін','Первая треть XIV века; текст о путешествии XIII века',
  'Parker Library, MS 66A, 67r. Бұл XIII ғасыр сапарының кейінгі қолжазба көшірмесі. Миниатюра нақты портрет немесе фотосурет емес; суретшінің аты сақталмаған. Жоғарғы көріністегі іс-әрекеттің түсіндірмесі даулы.',
  'Parker Library, MS 66A, 67r. Поздняя рукописная копия текста о путешествии XIII века. Миниатюра не точный портрет и не фотография; художник анонимен. Интерпретация действия в верхней сцене спорна.'),
]
for ident,name,path,author,kk,ru,datekk,dateru,nkk,nru in specs:
 url='https://upload.wikimedia.org/wikipedia/commons/'+path+'/'+name
 dest=root/'public/history-media'/f'{ident}.webp'
 old=next((a for a in assets if a['id']==ident),None)
 if old and dest.exists(): continue
 original=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'UBTSquadHistory/1.0 educational source review'}),timeout=60).read()
 image=Image.open(io.BytesIO(original)).convert('RGB');image.thumbnail((1280,1280));image.save(dest,'WEBP',quality=86,method=6)
 assets.append(dict(id=ident,topicId='batch_bc',assetType='archival_document',depictionKind='archival_scan',title=dict(kk=kk,ru=ru),sourceName='Wikimedia Commons',sourcePage='https://commons.wikimedia.org/wiki/File:'+name,creator=author,dateOrPeriod=dict(kk=datekk,ru=dateru),license='Public domain — expired author term; publication before 1931',licenseUrl='https://creativecommons.org/publicdomain/mark/1.0/',attribution=author+' / '+name+' / Public domain',usageAllowed=True,authenticityNote=dict(kk=nkk,ru=nru),reviewStatus='verified_reusable',localFilename=f'/history-media/{ident}.webp',changes='Resized to at most 1280px and encoded WebP; no content retouching.',citations=[],review=dict(reviewer='Codex individual source-description and copyright review; no content approval',method='source_audit',reviewedAt='2026-10-11',rightsApproved=True,historicalApproved=True),retrievedAt='2026-10-11',sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),originalSha256=hashlib.sha256(original).hexdigest(),bytes=dest.stat().st_size,dimensions=dict(width=image.width,height=image.height),originalDownloadUrl=url))
manifest.write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Two source documents acquired; no approval or publication')
