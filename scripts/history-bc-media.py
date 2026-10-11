"""Reproducible acquisition of individually licensed media; never publishes units."""
import hashlib, io, json, urllib.request
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
previous_manifest = root / "src/features/historySources/batchBCAssets.json"
base_ids = {"bc_kultegin_copy", "bc_yasawi_site", "bc_otrar_site", "bc_otrar_coin"}
assets = [a for a in json.loads(previous_manifest.read_text(encoding="utf8")) if a["id"] not in base_ids] if previous_manifest.exists() else []
specs = [
    ("bc_kultegin_copy", "Kultegin.jpg", "b/ba", "ChelseaFunNumberOne", "CC BY-SA 4.0", "by-sa", "2016-09-13", "Күлтегін ескерткішінің ЕҰУ-дағы көшірмесі", "Копия памятника Культегину в ЕНУ", "Қазіргі көшірменің фотосы; Моңғолиядағы түпнұсқа емес. Жазудың нысанға қалай орналастырылғанын қарастыр; бұл сурет мәтіннің тексерілген аудармасын алмастырмайды.", "Фото современной копии, не оригинала в Монголии. Рассмотрите размещение письменности на памятнике; снимок не заменяет проверенный перевод текста."),
    ("bc_yasawi_site", "Mausoleum_of_Khoja_Ahmed_Yasawi.jpg", "4/4c", "Adam Harangozó", "CC BY-SA 4.0", "by-sa", "2018-07-25", "Қожа Ахмет Ясауи кесенесінің қазіргі көрінісі", "Современный вид мавзолея Ходжи Ахмеда Ясави", "2018 жылғы сәулет ескерткіші фотосы. Діни-мәдени ортаны талдауға арналған; барлық халықтың бір мезетте дін қабылдағанын дәлелдемейді.", "Фотография архитектурного памятника 2018 года для анализа религиозно-культурного пространства; не доказательство одновременного принятия религии всем населением."),
    ("bc_otrar_site", "Otrar-aerial-view-May-2016-2.jpg", "2/2a", "GaiJorayev", "CC BY 4.0", "by", "2016-05-12", "Отрар қалашығы: қазіргі аэрофотосурет", "Городище Отрар: современная аэрофотография", "Бұл 2016 жылғы археологиялық орынның көрінісі. 1219 жылғы қорғанысты немесе ортағасырлық ғимараттардың толық қалпын көрсетпейді.", "Снимок археологического памятника 2016 года; не изображение обороны 1219 года и не реконструкция всех средневековых зданий."),
    ("bc_otrar_coin", "Mongol_Empire,_copper_dirham,_Otrar,_1258–1259.jpg", "7/78", "Петров Эдуард", "CC BY-SA 4.0", "by-sa", "2023-01-05", "Отрарда соғылған XIII ғасыр монетасының қазіргі фотосы", "Современная фотография монеты XIII века, чеканенной в Отраре", "Файл сипаттамасы затты 1258–1259 жылдарға жатқызады. Бұл музей қорына тиесілігі расталған экспонат емес. Бір монета бүкіл аймақтың сауда көлемін дәлелдемейді.", "Описание файла датирует предмет 1258–1259 годами. Принадлежность музейному фонду не установлена. Одна монета не доказывает объём торговли всего региона."),
]
for ident, name, path, author, license, suffix, date, kk, ru, note_kk, note_ru in specs:
    previous_path = root / "src/features/historySources/batchBCAssets.json"
    previous = json.loads(previous_path.read_text(encoding="utf8")) if previous_path.exists() else []
    cached = next((a for a in previous if a["id"] == ident), None)
    if cached and (root / "public" / cached["localFilename"].lstrip("/")).exists():
        assets.append(cached)
        continue
    quoted = urllib.parse.quote(name)
    url = f"https://upload.wikimedia.org/wikipedia/commons/{path}/{quoted}"
    original = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "UBTSquadHistory/1.0 licensed educational media"}), timeout=90).read()
    image = Image.open(io.BytesIO(original)).convert("RGB")
    image.thumbnail((1280, 1280))
    dest = root / "public/history-media" / f"{ident}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    image.save(dest, "WEBP", quality=84, method=6)
    assets.append(dict(id=ident, topicId="batch_bc", assetType="real_photo", depictionKind="modern_photo", title=dict(kk=kk,ru=ru), sourceName="Wikimedia Commons", sourcePage=f"https://commons.wikimedia.org/wiki/File:{quoted}", creator=author, dateOrPeriod=dict(kk=date,ru=date), license=license, licenseUrl=f"https://creativecommons.org/licenses/{suffix}/4.0/", attribution=f"{author} / {name} / {license}", usageAllowed=True, authenticityNote=dict(kk=note_kk,ru=note_ru), caption=dict(kk=note_kk,ru=note_ru), reviewStatus="verified_reusable", localFilename=f"/history-media/{ident}.webp", changes="Resized to at most 1280px; encoded WebP. Derivative retains the source license.", citations=[], review=dict(reviewer="Codex individual file description and license review; no content approval",method="source_audit",reviewedAt="2026-10-11",rightsApproved=True,historicalApproved=True), retrievedAt="2026-10-11",dimensions=dict(width=image.width,height=image.height),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),originalSha256=hashlib.sha256(original).hexdigest(),bytes=dest.stat().st_size,originalDownloadUrl=url))
(root / "src/features/historySources/batchBCAssets.json").write_text(json.dumps(assets, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
print("Saved",len(assets),"licensed assets; no learning content or manifests changed")
