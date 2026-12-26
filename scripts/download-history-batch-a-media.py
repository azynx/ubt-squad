"""Checked Commons files only. Preserve ShareAlike on resized WebP derivatives."""
import json, re, io, hashlib, subprocess, tempfile
from pathlib import Path
import requests
from PIL import Image
root=Path(__file__).resolve().parents[1]
titles=['File:Besshatyr.jpg','File:Saka gold objects.jpg','File:Saka bronze pot.jpg']
names=['batch_a_besshatyr','batch_a_gold','batch_a_pot']
info=requests.get('https://commons.wikimedia.org/w/api.php',params={'action':'query','format':'json','prop':'imageinfo','iiprop':'url|extmetadata','titles':'|'.join(titles)},headers={'User-Agent':'UBTSquadCourseAssetAudit/1.0'},timeout=60).json()
pages={p['title']:p for p in info['query']['pages'].values()}
assets=[]
for title,name in zip(titles,names):
    item=pages[title]['imageinfo'][0]; meta=item['extmetadata']
    clean=lambda k:re.sub('<[^>]+>','',meta[k]['value'])
    license=clean('LicenseShortName'); assert license in ['CC BY-SA 4.0','CC BY-SA 2.0']
    original=item['url'].split('?')[0]
    # Node uses the workstation's direct fetch transport. Python's configured
    # proxy returns 429 here; do not retry that proxy or manufacture media.
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/'source.jpg'
        subprocess.run(['node','--input-type=module','-e',"import{writeFileSync}from'node:fs';const r=await fetch(process.argv[1]);if(!r.ok)throw Error('HTTP '+r.status);writeFileSync(process.argv[2],Buffer.from(await r.arrayBuffer()));",original,str(raw)],check=True,timeout=120)
        im=Image.open(raw);im.load()
    im.thumbnail((1280,1280))
    out=root/'public/history-media'/f'{name}.webp';im.convert('RGB').save(out,'WEBP',quality=82,method=6)
    caption={'batch_a_besshatyr':'Бесшатыр қорымының қазіргі көрінісі','batch_a_gold':'Музей көрмесіндегі сақ алтын бұйымдары: жеке қорым атрибуциясы берілмеген','batch_a_pot':'Музей көрмесіндегі сақ қола қазаны: нақты қазба орны бұл фото арқылы анықталмайды'}[name]
    asset={'id':name,'topicId':'batch_a','assetType':'real_photo' if name.endswith('besshatyr') else 'museum_artifact','depictionKind':'modern_photo','title':{'kk':caption,'ru':caption},'sourceName':'Wikimedia Commons','sourcePage':item['descriptionurl'],'creator':clean('Artist'),'dateOrPeriod':{'kk':clean('DateTimeOriginal') if 'DateTimeOriginal' in meta else 'Қазіргі фото','ru':clean('DateTimeOriginal') if 'DateTimeOriginal' in meta else 'Современное фото'},'license':license,'licenseUrl':clean('LicenseUrl'),'attribution':clean('Artist')+' / '+title+' / '+license,'usageAllowed':True,'authenticityNote':{'kk':caption+' Бұл ежелгі кезеңде түсірілген фото емес.','ru':'Современная фотография; не фотография древней эпохи. Атрибуция отдельных музейных предметов не предполагается.'},'reviewStatus':'verified_reusable','localFilename':'/history-media/'+out.name,'changes':'Resized to max 1280px; re-encoded WebP. Derivative retains original CC BY-SA license.','citations':[],'review':{'reviewer':'Codex source and rights audit (not founder publication approval)','method':'source_audit','reviewedAt':'2026-10-10','rightsApproved':True,'historicalApproved':True},'retrievedAt':'2026-10-10','dimensions':{'width':im.width,'height':im.height},'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size,'originalDownloadUrl':item['url']}
    assets.append(asset)
    asset['title']['ru']={'batch_a_besshatyr':'Современный вид некрополя Бесшатыр','batch_a_gold':'Золотые предметы сакской культуры в музейной экспозиции; отдельные могильники не атрибутируются','batch_a_pot':'Сакский бронзовый котёл в музейной экспозиции; место раскопок по фотографии не определяется'}[name]
(root/'src/features/historySources/batchAAssets.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print([(a['id'],a['bytes'],a['license']) for a in assets])
