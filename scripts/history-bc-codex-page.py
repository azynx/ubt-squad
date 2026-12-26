"""Render one legally reusable 1880 edition page, explicitly not the medieval manuscript."""
import hashlib,json,urllib.request
from pathlib import Path
import pypdfium2 as pdf
root=Path(__file__).resolve().parents[1]
source=root.parents[1]/"outputs/history-bc/supplemental/codex-1880.pdf"
download="https://upload.wikimedia.org/wikipedia/commons/5/5a/Codex_cumanicus%2C_Bibliothecae_ad_templum_divi_Marci_Venetiarum_primum_ex_integro_editit_prolegomenis_notis_et_compluribus_glossariis_instruxit_comes_G%C3%A9za_Kuun_%28IA_codexcumanicusbi00kuunuoft%29.pdf"
if not source.exists():
 source.parent.mkdir(parents=True,exist_ok=True)
 source.write_bytes(urllib.request.urlopen(urllib.request.Request(download,headers={'User-Agent':'UBTSquadHistory/1.0 public-domain edition review'}),timeout=90).read())
doc=pdf.PdfDocument(str(source))
image=doc[8].render(scale=2).to_pil().convert("RGB")
image.thumbnail((1000,1280))
dest=root/"public/history-media/bc_codex_1880.webp"
image.save(dest,"WEBP",quality=86,method=6)
manifest=root/"src/features/historySources/batchBCAssets.json"
assets=[a for a in json.loads(manifest.read_text(encoding="utf8")) if a["id"]!="bc_codex_1880"]
assets.append(dict(id="bc_codex_1880",topicId="batch_bc",assetType="archival_document",depictionKind="archival_scan",title=dict(kk="Кодекс Куманикус: 1880 жылғы ғылыми басылымның титул беті",ru="Кодекс Куманикус: титульный лист научного издания 1880 года"),sourceName="Wikimedia Commons / Internet Archive / University of Toronto",sourcePage="https://commons.wikimedia.org/wiki/File:Codex_cumanicus,_Bibliothecae_ad_templum_divi_Marci_Venetiarum_primum_ex_integro_editit_prolegomenis_notis_et_compluribus_glossariis_instruxit_comes_G%C3%A9za_Kuun_(IA_codexcumanicusbi00kuunuoft).pdf",creator="Géza Kuun (editor, 1838–1905); Robarts / University of Toronto digitization",dateOrPeriod=dict(kk="1880 жылғы басылым; ортағасырлық мәтіннің кейінгі ғылыми жариялануы",ru="Издание 1880 года; поздняя научная публикация средневекового текста"),license="Public domain — pre-1931 publication; editor died 1905, life+100 expired",licenseUrl="https://creativecommons.org/publicdomain/mark/1.0/",attribution="Géza Kuun, Codex Cumanicus, Budapest, 1880; scan Robarts / University of Toronto; Public domain",usageAllowed=True,authenticityNote=dict(kk="Бұл XIV ғасыр қолжазбасының түпнұсқа беті емес: 1880 жылғы ғылыми басылымның титулы. Мәтіннің дәуірі мен оны кейін жариялаған жылды ажырат. Төмендегі MDCCCLXXX белгісі — 1880.",ru="Это не оригинальная страница рукописи XIV века: титул научного издания 1880 года. Различайте эпоху текста и дату поздней публикации. MDCCCLXXX внизу означает 1880."),reviewStatus="verified_reusable",localFilename="/history-media/bc_codex_1880.webp",dimensions=dict(width=image.width,height=image.height),changes="PDF page 9 rendered and resized as WebP; no content retouching. Public-domain source retained.",citations=[],review=dict(reviewer="Codex individual PD file description, publication and editor metadata review; no batch approval",method="source_audit",reviewedAt="2026-10-11",rightsApproved=True,historicalApproved=True),retrievedAt="2026-10-11",sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),originalSha256=hashlib.sha256(source.read_bytes()).hexdigest(),bytes=dest.stat().st_size,originalDownloadUrl=download+"#page=9"))
manifest.write_text(json.dumps(assets,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
print("Saved one public-domain edition page; original manuscript not claimed")
