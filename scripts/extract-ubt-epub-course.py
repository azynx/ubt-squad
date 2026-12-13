"""
UBT SQUAD — Official Kazakhstan School Textbook EPUB -> Structured Paragraph Course Extractor.
Reads manifest.json + verified EPUB textbooks from C:\\Users\\user\\Desktop\\ҰБТ КІТАП\\<SUBJECT>
and outputs public/courses/<subjectId>/manifest.json + grade-<N>.json matching physics/geography schema
so Course Academy + Grounded Textbook RAG index real paragraphs with exact textbook provenance.
"""
import argparse
import html
import json
import os
import re
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
import xml.etree.ElementTree as ET


def strip_html(raw: str) -> str:
    raw = re.sub(r"<script[\s\S]*?</script>", " ", raw, flags=re.I)
    raw = re.sub(r"<style[\s\S]*?</style>", " ", raw, flags=re.I)
    raw = re.sub(r"</?(p|div|br|li|h[1-6]|tr|section|article)[^>]*>", "\n", raw, flags=re.I)
    raw = re.sub(r"<[^>]+>", " ", raw)
    raw = html.unescape(raw)
    lines = [re.sub(r"[ \t\u00a0]+", " ", l).strip() for l in raw.splitlines()]
    return "\n".join(l for l in lines if l)


def read_epub_text(epub_path: Path) -> str:
    chunks = []
    with zipfile.ZipFile(epub_path, "r") as zf:
        names = zf.namelist()
        # Try spine order from OPF first
        spine_files = []
        opf_candidates = [n for n in names if n.lower().endswith(".opf")]
        if opf_candidates:
            try:
                opf_path = opf_candidates[0]
                opf_dir = os.path.dirname(opf_path)
                root = ET.fromstring(zf.read(opf_path))
                ns = {"opf": "http://www.idpf.org/2007/opf"}
                manifest = {}
                for item in root.findall(".//opf:manifest/opf:item", ns) or root.findall(".//{*}item"):
                    iid = item.attrib.get("id")
                    href = item.attrib.get("href")
                    if iid and href:
                        full = os.path.normpath(os.path.join(opf_dir, href)).replace("\\", "/")
                        manifest[iid] = full
                for ref in root.findall(".//opf:spine/opf:itemref", ns) or root.findall(".//{*}itemref"):
                    idref = ref.attrib.get("idref")
                    if idref in manifest and manifest[idref] in names:
                        spine_files.append(manifest[idref])
            except Exception:
                spine_files = []
        if not spine_files:
            spine_files = sorted(n for n in names if re.search(r"\.(xhtml|html|htm)$", n, re.I))

        for name in spine_files:
            try:
                data = zf.read(name).decode("utf-8", errors="ignore")
                txt = strip_html(data)
                if len(txt) >= 30:
                    chunks.append(txt)
            except Exception:
                continue
    return "\n\n".join(chunks)


PARA_RE = re.compile(
    r"^(?:§\s*(\d+(?:[-–]\d+)?)\.?|(\d{1,2})\s*[-–]?\s*параграф\.?)\s*(.*)$",
    re.I,
)


def split_paragraphs(full_text: str, subject: str, grade: int, lang: str, source_label: str):
    lines = [l.strip() for l in full_text.splitlines() if l.strip()]
    buckets = []
    cur_num = None
    cur_title = ""
    cur_lines = []

    for line in lines:
        m = PARA_RE.match(line)
        if m and len(line) <= 170:
            if cur_num is not None and len(" ".join(cur_lines)) >= 220:
                buckets.append((cur_num, cur_title, cur_lines))
            cur_num = (m.group(1) or m.group(2) or str(len(buckets) + 1)).strip()
            cur_title = (m.group(3) or "").strip(" .:-–—")
            cur_lines = []
        else:
            if cur_num is not None and not cur_title and 6 <= len(line) <= 140 and not re.match(r"^\d+$", line):
                cur_title = line.strip(" .:-–—")
            else:
                cur_lines.append(line)

    if cur_num is not None and len(" ".join(cur_lines)) >= 220:
        buckets.append((cur_num, cur_title, cur_lines))

    # Fallback: if textbook doesn't use § markers, split cleanly into chapter-sized chunks
    if len(buckets) < 4:
        buckets = []
        buf = []
        wcount = 0
        idx = 1
        for line in lines:
            buf.append(line)
            wcount += len(line.split())
            if wcount >= 650:
                title = next((l for l in buf if 10 <= len(l) <= 110), f"Тақырып {idx}")
                buckets.append((str(idx), title, buf))
                buf = []
                wcount = 0
                idx += 1
        if buf and wcount >= 120:
            title = next((l for l in buf if 10 <= len(l) <= 110), f"Тақырып {idx}")
            buckets.append((str(idx), title, buf))

    # Deduplicate by paragraph number keeping the richest version
    dedup = {}
    for num, title, body_lines in buckets:
        body = " ".join(body_lines)
        if num not in dedup or len(body) > len(" ".join(dedup[num][2])):
            dedup[num] = (num, title or f"§{num}", body_lines)

    ordered = sorted(
        dedup.values(),
        key=lambda x: int(re.match(r"\d+", x[0]).group(0)) if re.match(r"\d+", x[0]) else 999,
    )[:70]

    results = []
    for order_idx, (num, title, body_lines) in enumerate(ordered, start=1):
        full_body = " ".join(body_lines)
        sentences = [
            s.strip()
            for s in re.split(r"(?<=[.!?])\s+", full_body)
            if 35 <= len(s.strip()) <= 260
        ]
        theory_blocks = []
        block = []
        for s in sentences[:42]:
            block.append(s)
            if len(" ".join(block)) >= 320:
                theory_blocks.append(" ".join(block))
                block = []
            if len(theory_blocks) >= 10:
                break
        if block and len(theory_blocks) < 10:
            theory_blocks.append(" ".join(block))
        if not theory_blocks:
            theory_blocks = [full_body[:1200]]

        # Extract informative key facts (sentences with dates, definitions, or clear verbs)
        fact_candidates = [
            s for s in sentences
            if re.search(r"\b\d{3,4}\b|—|–|деп аталады|называется|қалыптасты|құрылды|образует|является", s, re.I)
        ]
        if len(fact_candidates) < 6:
            fact_candidates = sentences[:10]
        facts = []
        for fi, sent in enumerate(fact_candidates[:8], start=1):
            facts.append({
                "no": f"{fi:02d}",
                "prompt": f"§{num} маңызды дерек #{fi}" if lang == "kk" else f"Ключевой факт §{num} (#{fi})",
                "answer": sent,
                "sourceRef": f"{source_label}, §{num}",
            })
        flashcards = [
            {
                "id": f"fc-{subject}-{grade}-{num}-{fi}",
                "front": f["prompt"],
                "back": f["answer"],
                "sourceRef": f["sourceRef"],
            }
            for fi, f in enumerate(facts[:6], start=1)
        ]

        pid = f"{subject}-g{grade}-p{re.sub(r'[^0-9a-zA-Z]+', '_', num)}"
        results.append({
            "id": pid,
            "subject": subject,
            "grade": grade,
            "lang": lang,
            "paragraphNum": num,
            "order": order_idx,
            "title": title[:160],
            "sourceLabel": f"{source_label} · §{num}",
            "wordCount": len(full_body.split()),
            "theoryBlocks": theory_blocks,
            "keyTerms": [],
            "facts": facts,
            "flashcards": flashcards,
            "homework": {
                "checklist": [
                    f"§{num} («{title[:80]}») негізгі фактілерін дәптерге түртіп алу"
                    if lang == "kk"
                    else f"Выписать главные факты и даты из §{num} («{title[:80]}»)",
                    f"{len(flashcards)} FSRS карточкасын өтіп бекіту"
                    if lang == "kk"
                    else f"Пройти {len(flashcards)} карточек FSRS для закрепления",
                ],
                "textbookTasks": [],
                "untPrompt": (
                    f"ҰБТ тапсырмасы (§{num}): басты оқиға/ұғым бойынша 3 негізгі қорытынды жаз."
                    if lang == "kk"
                    else f"Задание ЕНТ (§{num}): сформулируй 3 ключевых вывода по параграфу."
                ),
            },
        })
    return results


def build_subject(subject_dir: Path, subject_id: str, out_dir: Path):
    manifest_path = subject_dir / "manifest.json"
    if not manifest_path.exists():
        raise FileNotFoundError(f"Missing {manifest_path}")
    raw_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    records = [r for r in raw_manifest.get("records", []) if r.get("status") == "downloaded" and r.get("file_format") == "epub"]

    by_grade = {}
    for rec in records:
        grade = int(rec.get("grade") or 0)
        lang = "kk" if str(rec.get("language", "")).upper().startswith("KAZ") else "ru"
        lp = Path(rec.get("local_path", ""))
        if not grade or not lp.exists():
            continue
        by_grade.setdefault(grade, {}).setdefault(lang, []).append((rec, lp))

    out_dir.mkdir(parents=True, exist_ok=True)
    grades_summary = []
    total_paragraphs = 0

    for grade in sorted(by_grade.keys()):
        lang_packs = {}
        sources = {}
        for lang in ("kk", "ru"):
            candidates = by_grade[grade].get(lang, [])
            if not candidates:
                continue
            # Prefer Part 1 / non-empty single textbook with richest extractable text
            best_paras = []
            best_src = ""
            for rec, lp in candidates[:2]:
                src = f"{grade} кл. · {rec.get('publisher', '')} ({rec.get('publication_year', '')}) · {rec.get('authors', '')}"
                try:
                    txt = read_epub_text(lp)
                    paras = split_paragraphs(txt, subject_id, grade, lang, src)
                    if len(paras) > len(best_paras):
                        best_paras = paras
                        best_src = src
                except Exception as exc:
                    print(f"  [warn] failed {lp.name}: {exc}", file=sys.stderr)
            if best_paras:
                lang_packs[lang] = best_paras
                sources[lang] = best_src

        if not lang_packs:
            continue

        primary_lang = "kk" if "kk" in lang_packs else "ru"
        secondary_lang = "ru" if primary_lang == "kk" and "ru" in lang_packs else primary_lang
        p_list = lang_packs[primary_lang]
        s_map = {p["paragraphNum"]: p for p in lang_packs[secondary_lang]}

        grade_entries = []
        toc = []
        for p in p_list:
            other = s_map.get(p["paragraphNum"], p)
            kk_obj = p if primary_lang == "kk" else other
            ru_obj = other if primary_lang == "kk" else p
            entry = {
                "id": p["id"],
                "grade": grade,
                "paragraphNum": p["paragraphNum"],
                "order": p["order"],
                "hasBothLangs": "kk" in lang_packs and "ru" in lang_packs and kk_obj["id"] != ru_obj["id"],
                "kk": kk_obj,
                "ru": ru_obj,
                "wordCount": max(kk_obj["wordCount"], ru_obj["wordCount"]),
            }
            grade_entries.append(entry)
            toc.append({
                "id": entry["id"],
                "paragraphNum": entry["paragraphNum"],
                "order": entry["order"],
                "titleKk": kk_obj["title"],
                "titleRu": ru_obj["title"],
                "wordCount": entry["wordCount"],
                "factsCount": len(kk_obj["facts"]),
            })

        (out_dir / f"grade-{grade}.json").write_text(
            json.dumps(grade_entries, ensure_ascii=False),
            encoding="utf-8",
        )
        total_paragraphs += len(grade_entries)
        grades_summary.append({
            "grade": grade,
            "count": len(grade_entries),
            "kkSource": sources.get("kk", sources.get("ru", "")),
            "ruSource": sources.get("ru", sources.get("kk", "")),
            "toc": toc,
        })
        print(f"  [{subject_id}] grade {grade}: {len(grade_entries)} paragraphs extracted")

    manifest_out = {
        "subject": subject_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "provenance": {
            "officialCatalogUrl": "https://www.gov.kz/org/edu/documents/details/892700?lang=kk",
            "sourceFolder": str(subject_dir.name),
            "verificationStatus": "VERIFIED",
        },
        "totalParagraphs": total_paragraphs,
        "grades": grades_summary,
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest_out, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"[DONE] {subject_id}: {total_paragraphs} paragraphs across {len(grades_summary)} grades -> {out_dir}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--source-dir", required=True)
    ap.add_argument("--subject-id", required=True)
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()
    build_subject(Path(args.source_dir), args.subject_id, Path(args.out_dir))
