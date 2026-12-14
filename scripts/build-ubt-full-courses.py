"""
UBT SQUAD — Master Full-Course Builder from Official `ҰБТ КІТАП` Library (ALL 14 Book-Backed Subjects).

Reads:
  1. Text EPUB textbooks directly from C:\\Users\\user\\Desktop\\ҰБТ КІТАП\\<SUBJECT>
  2. Extracted PDF textbooks from scratch/pdf_cache/*.txt
  3. Native Windows WinRT OCR texts from scratch/ocr_cache/*.txt (for scanned EPUBs incl. History 5/7/8/11, Bio 8/9, Chem 7, Math 7, World History 5, Law 11)

Outputs:
  public/courses/<subjectId>/manifest.json
  public/courses/<subjectId>/grade-<N>.json

Every single § paragraph is structured directly for UBT SQUAD's «ДӘПТЕР · Оқулық Студиясы»
(TopicWorkspace + KonspektView + RichVisual + LessonPlayer) AND remains 100% compatible with
server/textbookRag.ts!
"""
import hashlib
import html
import json
import os
import random
import re
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
import xml.etree.ElementTree as ET

KITAP_ROOT = Path(r"C:\Users\user\Desktop\ҰБТ КІТАП")
SCRATCH_ROOT = Path(r"C:\Users\user\.gemini\antigravity\brain\5bd49b65-01cb-4c08-9cee-f0a43c29b5a1\scratch")
OCR_CACHE = SCRATCH_ROOT / "ocr_cache"
PDF_CACHE = SCRATCH_ROOT / "pdf_cache"
OUT_ROOT = Path(r"C:\Users\user\.gemini\antigravity\scratch\ubt-squad\public\courses")

# ───────────────────────── Geographic & Historical Atlases (0..100 normalized SVG coords) ─────────────────────────

KZ_ATLAS = [
    ("Астана", ["астана", "нұр-сұлтан", "ақмола", "целиноград"], 56, 26, "Қазақстан Республикасының астанасы, Есіл өзенінің бойында (1997 ж. бері).", "Астана"),
    ("Алматы", ["алматы", "верный", "алма-ата", "жетісу алатау", "іле алатау"], 77, 74, "Оңтүстік-шығыстағы ірі мегаполис, 1929–1997 жж. Қазақстан астанасы.", "Мегаполис"),
    ("Түркістан", ["түркістан", "ясы", "яссауи", "ясауи", "туркестан"], 48, 79, "Қазақ хандығының рухани әрі саяси астанасы, Қожа Ахмет Ясауи кесенесі.", "Астана"),
    ("Отырар", ["отырар", "фараб", "фараби", "отрар"], 47, 81, "Ұлы Жібек жолындағы ірі қала, Әбу Насыр әл-Фарабидің отаны (1219 ж. Отырар опаты).", "Жібек жолы"),
    ("Сарайшық", ["сарайшық", "сарайчик"], 17, 50, "Жайық бойындағы Алтын Орда, Ноғай Ордасы және Қасым хан тұсындағы қала.", "Ортағасыр"),
    ("Сығанақ", ["сығанақ", "сыгнак"], 44, 75, "Қыпшақ бірлестігі, Ақ Орда және Қазақ хандығының ірі сауда орталығы.", "Ақ Орда"),
    ("Шу–Талас", ["шу өзен", "талас", "қозыбасы", "козыбасы", "қазақ хандығ", "казахское ханство"], 60, 79, "1465–1466 жж. Керей мен Жәнібек сұлтандар Қазақ хандығын құрған өңір.", "1465 ж."),
    ("Тараз", ["тараз", "әулиеата", "аулие-ата", "атлах"], 61, 82, "2000 жылдан астам тарихы бар көпестер қаласы; 751 ж. Атлах шайқасы өңірі.", "751 ж."),
    ("Ботай", ["ботай"], 47, 17, "Солтүстік Қазақстандағы энеолит қонысы — әлемде жылқы алғаш қолға үйретілген ошақ.", "Энеолит"),
    ("Берел", ["берел", "бесшатыр", "шілікті", "шиликти"], 88, 43, "Шығыс Қазақстандағы сақ дәуірінің патша қорғандары (мәңгілік тоң олжалары).", "Сақ дәуірі"),
    ("Есік (Алтын адам)", ["есік", "иссык", "алтын адам", "золотой человек"], 80, 74, "1969 ж. К. Ақышев ашқан сақ жауынгерінің (б.з.б. V–IV ғғ.) қорғаны.", "Сақ дәуірі"),
    ("Жезқазған", ["жезқазған", "жезказган", "беғазы", "бегазы", "ұлытау", "улытау"], 49, 54, "Ежелгі мыс металлургиясының орталығы және Жошы хан/Алаша хан кесенелері (Ұлытау).", "Ұлытау"),
    ("Каспий теңізі", ["каспий", "маңғыстау", "мангистау", "атырау", "ақтау", "актау"], 14, 66, "Әлемдегі ең ірі тұйық көл-теңіз, мұнай-газ қорына бай батыс өңір.", "Батыс"),
    ("Арал теңізі", ["арал", "қызылорда", "кызылорда", "жанкент", "янгикент"], 33, 72, "Сырдария мен Әмудария құятын тұйық көл; экологиялық зерттеу аймағы.", "Экология"),
    ("Балқаш көлі", ["балқаш", "балхаш", "жетісу", "семиречье", "іле өзен", "река или"], 71, 64, "Батысы тұщы, шығысы тұзды бірегей көл; Жетісу өңірінің негізгі су айдыны.", "Жетісу"),
    ("Алтай таулары", ["алтай", "өскемен", "усть-каменогорск", "ертіс", "иртыш", "зайсан"], 87, 36, "Түркі халықтарының алтын бесігі, Ертіс өзені мен полиметалл кендерінің өңірі.", "Шығыс"),
    ("Семей", ["семей", "семипалатинск", "абай", "жидебай", "полигон"], 79, 34, "Алаш ордасының орталығы, Абай отаны және 1991 ж. жабылған ядролық полигон өңірі.", "Алаш / Абай"),
    ("Қарағанды", ["қарағанды", "караганд", "теміртау", "сарыарқа", "сарыарка"], 60, 44, "Орталық Қазақстан (Сарыарқа) көмір және металлургия бассейні.", "Орталық"),
    ("Орал (Жайық)", ["орал", "уральск", "жайық", "урал рек", "бөкей", "букеев"], 17, 34, "Жайық өзені аңғары, Сырым Датұлы мен Исатай–Махамбет көтерілістерінің өңірі.", "Батыс"),
    ("Орбұлақ / Аңырақай", ["орбұлақ", "орбулак", "аңырақай", "аныракай", "бұланты", "буланты", "жоңғар", "джунгар"], 72, 72, "Қазақ-жоңғар соғысындағы шешуші жеңістер (1643 ж. Орбұлақ, 1729–1730 жж. Аңырақай).", "Ерлік"),
    ("Байқоңыр", ["байқоңыр", "байконур", "ғарыш", "космодром"], 39, 71, "1955 ж. құрылған әлемдегі ең ірі ғарыш айлағы (1961 ж. Ю. Гагарин, 1991 ж. Т. Әубәкіров).", "Ғарыш"),
    ("Шымкент / Сауран", ["шымкент", "сауран", "сайрам", "испиджаб"], 53, 84, "Оңтүстік Қазақстандағы көне отырықшы-қалалық өркениет орталығы.", "Оңтүстік"),
    ("Қостанай / Торғай", ["қостанай", "костанай", "торғай", "тургай", "амангелді", "алтынсарин"], 41, 24, "Ы. Алтынсарин ашқан мектептер мен 1916 ж. Торғай көтерілісінің өңірі.", "Солтүстік"),
    ("Ақтөбе", ["ақтөбе", "актобе", "мұғалжар", "мугоджары", "хром"], 27, 41, "Батыс Қазақстандағы хром-никель кендері мен Мұғалжар таулары өңірі.", "Батыс"),
    ("Көкшетау / Бурабай", ["көкшетау", "кокшетау", "бурабай", "абылай", "петропавл"], 55, 19, "Абылай хан ордасы тігілген, табиғаты көркем Солтүстік Қазақстан өңірі.", "Абылай ордасы"),
]

WORLD_ATLAS = [
    ("Ежелгі Египет", ["египет", "мысыр", "ніл", "нил", "пирамид", "фараон", "перғауын"], 56, 46, "Ніл өзені алқабындағы ежелгі өркениет (б.з.б. 3000 ж. Менес, иероглиф, пирамидалар).", "Африка"),
    ("Месопотамия", ["месопотам", "шумер", "вавилон", "тигр", "евфрат", "хаммурапи", "ассир"], 61, 41, "Тигр мен Евфрат аралығындағы Қосөзен өркениеті (сына жазу, Хаммурапи заңдары).", "Алдыңғы Азия"),
    ("Ежелгі Грекия", ["грекия", "греци", "афина", "спарта", "эллад", "македон", "гомер"], 54, 34, "Балқан түбегіндегі полистер өркениеті, демократия мен философия отаны.", "Еуропа"),
    ("Ежелгі Рим / Италия", ["рим", "итал", "венеци", "флоренц", "цезарь", "қайта өрлеу", "возрождени"], 50, 32, "Апеннин түбегі, Рим империясы және Еуропалық Қайта өрлеу (Ренессанс) ошағы.", "Еуропа"),
    ("Византия / Түркия", ["византи", "константинополь", "осман", "түркия", "турци", "стамбул"], 57, 35, "Шығыс Рим (Византия) және Осман империясының тоғысқан стратегиялық аймағы.", "Еуразия"),
    ("Ұлыбритания", ["британи", "англи", "лондон", "өнеркәсіп төңкеріс", "промышленный переворот"], 45, 22, "Аралдық держава, парламентаризм мен XVIII ғ. Өнеркәсіп төңкерісінің отаны.", "Еуропа"),
    ("Франция", ["франци", "париж", "наполеон", "людовик", "бастил"], 47, 27, "Батыс Еуропаның жетекші елі, 1789 ж. Ұлы француз революциясының отаны.", "Еуропа"),
    ("Германия", ["германи", "прусси", "берлин", "бисмарк", "реформация", "лютер"], 50, 24, "Орталық Еуропа; XVI ғ. Реформация мен 1871 ж. неміс бірлестігі.", "Еуропа"),
    ("Испания / Португалия", ["испани", "португал", "колумб", "магеллан", "васко да гама"], 44, 33, "Пиреней түбегі — XV–XVI ғғ. Ұлы географиялық ашулардың бастауы.", "Атлант"),
    ("Ресей", ["ресей", "росси", "мәскеу", "москва", "петербург", "ксро", "ссср", "петр"], 64, 18, "Шығыс Еуропа мен Солтүстік Азияны алып жатқан мемлекет.", "Еуразия"),
    ("Қазақстан / Орталық Азия", ["қазақстан", "казахстан", "орталық азия", "центральная азия", "жібек жолы", "шелковый путь"], 67, 31, "Еуразия кіндігі, Ұлы дала өркениеті мен Ұлы Жібек жолының басты көпірі.", "Орталық Азия"),
    ("Қытай", ["қытай", "китай", "цинь", "хань", "мин", "пекин", "хуанхэ", "янцзы"], 80, 39, "Хуанхэ мен Янцзы алқабы; қағаз, оқ-дәрі, компас, жібек және Ұлы Қытай қорғаны.", "Шығыс Азия"),
    ("Үндістан", ["үндістан", "индия", "ганг", "инд", "дели", "могол", "буддизм", "ганди"], 72, 49, "Инд пен Ганг алқабы; көне өркениет, ондық санау жүйесі және шахмат отаны.", "Оңтүстік Азия"),
    ("Жапония", ["жапони", "япони", "токио", "мэйдзи", "сегун", "самурай"], 89, 37, "Тынық мұхитындағы арал мемлекет; 1868 ж. Мэйдзи жаңғыруы және технологиялық серпіліс.", "Тынық мұхиты"),
    ("Араб әлемі / Парсы", ["араб", "халифат", "мекке", "бағдад", "иран", "парсы", "перси"], 62, 45, "Таяу және Орта Шығыс — Ислам өркениеті, ғылым мен сауда орталығы.", "Таяу Шығыс"),
    ("АҚШ / Солт. Америка", ["ақш", "сша", "америк", "вашингтон", "канада", "линкольн", "рузвельт"], 20, 34, "Солтүстік Америка; 1776 ж. Тәуелсіздік декларациясы және ірі индустриялық держава.", "Америка"),
    ("Латын Америкасы", ["бразили", "мексик", "ацтек", "майя", "инк", "оңтүстік америк", "южная америк", "амазонк"], 27, 68, "Оңтүстік және Орталық Америка; ежелгі майя/инк өркениеттері мен Анд таулары.", "Оңт. Америка"),
    ("Африка", ["африк", "сахара", "конго", "эфиоп", "оар"], 53, 62, "Ежелгі адамзат бесігі, Сахара шөлі, Ніл өзені және бай табиғи ресурстар материгі.", "Африка"),
    ("Австралия және Мұхития", ["австрали", "мұхития", "океани", "жаңа зеланди"], 86, 76, "Ең кіші әрі ең құрғақ материк, бірегей эндемик флора мен фауна отаны.", "Австралия"),
]

# ───────────────────────── Subject Registry Mapping ─────────────────────────

SUBJECT_CONFIGS = [
    {
        "id": "history",
        "title_kk": "Қазақстан тарихы",
        "title_ru": "История Казахстана",
        "folders": ["ҚАЗАҚСТАН ТАРИХЫ"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {
            (5, "ru"): ("history_g05_ru.txt", "5 кл. · Атамұра (2017) · Б. Кумеков"),
            (7, "ru"): ("history_g07_ru.txt", "7 кл. · Атамұра (2025) · З. Кабульдинов"),
            (8, "ru"): ("history_g08_ru.txt", "8 кл. · Атамұра (2025) · З. Кабульдинов"),
            (11, "ru"): ("history_g11_ru.txt", "11 кл. · Атамұра (2020) · З. Кабульдинов"),
        },
        "pdf_map": {},
        "visual_mode": "kz_history",
    },
    {
        "id": "world_history",
        "title_kk": "Дүниежүзі тарихы",
        "title_ru": "Всемирная история",
        "folders": ["ДҮНИЕЖҮЗІ ТАРИХЫ"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {
            (5, "ru"): ("world_history_g05_ru.txt", "5 кл. · Атамұра (2017) · Т. Тулебаев"),
        },
        "pdf_map": {},
        "visual_mode": "world_history",
    },
    {
        "id": "physics",
        "title_kk": "Физика",
        "title_ru": "Физика",
        "folders": ["ФИЗИКА 7-11"],
        "grades": [7, 8, 9, 10, 11],
        "ocr_map": {},
        "pdf_map": {
            (9, "ru"): ("physics_g09_ru.txt", "9 кл. · Арман-ПВ (2019) · Н. Закирова"),
        },
        "visual_mode": "physics",
    },
    {
        "id": "geography",
        "title_kk": "География",
        "title_ru": "География",
        "folders": ["ГЕОГРАФИЯ 7-11"],
        "grades": [7, 8, 9, 10, 11],
        "ocr_map": {},
        "pdf_map": {
            (7, "kk"): ("geography_g07_kk.txt", "7 сынып · Алматыкітап (2025) · Р. Қаратабанов"),
            (8, "kk"): ("geography_g08_kk.txt", "8 сынып · Алматыкітап (2025) · Р. Қаратабанов"),
            (8, "ru"): ("geography_g08_ru.txt", "8 кл. · Алматыкітап (2025) · Р. Карабанов"),
        },
        "visual_mode": "geography",
    },
    {
        "id": "biology",
        "title_kk": "Биология",
        "title_ru": "Биология",
        "folders": ["БИОЛОГИЯ"],
        "grades": [7, 8, 9, 10, 11],
        "ocr_map": {
            (7, "ru"): ("biology_g07_ru.txt", "7 кл. · Атамұра (2025) · А. Соловьева"),
            (8, "ru"): ("biology_g08_ru.txt", "8 кл. · Атамұра (2018) · А. Соловьева"),
            (9, "ru"): ("biology_g09_ru.txt", "9 кл. · Атамұра (2019) · Н. Асанов"),
        },
        "pdf_map": {},
        "visual_mode": "biology",
    },
    {
        "id": "chemistry",
        "title_kk": "Химия",
        "title_ru": "Химия",
        "folders": ["ХИМИЯ 7-11"],
        "grades": [7, 8, 9, 10, 11],
        "ocr_map": {
            (7, "ru"): ("chemistry_g07_ru.txt", "7 кл. · Мектеп (2025) · М. Оспанова"),
        },
        "pdf_map": {},
        "visual_mode": "chemistry",
    },
    {
        "id": "math",
        "title_kk": "Математика (Алгебра және Геометрия)",
        "title_ru": "Математика (Алгебра и Геометрия)",
        "folders": ["АЛГЕБРА 7-11", "ГЕОМЕТРИЯ 7-11"],
        "grades": [7, 8, 9, 10, 11],
        "ocr_map": {
            (7, "ru"): ("algebra_g07_ru.txt", "7 кл. · Атамұра (2025) · А. Шыныбеков (Алгебра + Геометрия)"),
        },
        "extra_ocr_map": {
            (7, "ru"): ("geometry_g07_ru.txt", "7 кл. · Атамұра (2025) · А. Шыныбеков (Геометрия)"),
        },
        "pdf_map": {},
        "visual_mode": "math",
    },
    {
        "id": "math_literacy",
        "title_kk": "Математикалық сауаттылық",
        "title_ru": "Математическая грамотность",
        "folders": ["МАТ САУАТТЫЛЫҚ"],
        "grades": [5, 6],
        "ocr_map": {},
        "pdf_map": {},
        "visual_mode": "math",
    },
    {
        "id": "cs",
        "title_kk": "Информатика",
        "title_ru": "Информатика",
        "folders": ["ИНФОРМАТИКА"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {},
        "pdf_map": {
            (5, "kk"): ("cs_g05_kk.txt", "5 сынып · Алматыкітап (2020) · Р. Қадырқұлов"),
            (5, "ru"): ("cs_g05_ru.txt", "5 кл. · Алматыкітап (2020) · Р. Кадиркулов"),
            (6, "kk"): ("cs_g06_kk.txt", "6 сынып · Алматыкітап (2020) · Р. Қадырқұлов"),
            (6, "ru"): ("cs_g06_ru.txt", "6 кл. · Алматыкітап (2020) · Р. Кадиркулов"),
            (7, "kk"): ("cs_g07_kk.txt", "7 сынып · Алматыкітап (2021) · Р. Қадырқұлов"),
            (7, "ru"): ("cs_g07_ru.txt", "7 кл. · Алматыкітап (2021) · Р. Кадиркулов"),
            (8, "kk"): ("cs_g08_kk.txt", "8 сынып · Алматыкітап (2021) · Р. Қадырқұлов"),
            (8, "ru"): ("cs_g08_ru.txt", "8 кл. · Алматыкітап (2021) · Р. Кадиркулов"),
            (11, "kk"): ("cs_g11_kk.txt", "11 сынып · Алматыкітап (2020) · В. Архипова"),
            (11, "ru"): ("cs_g11_ru.txt", "11 кл. · Алматыкітап (2020) · В. Архипова"),
        },
        "visual_mode": "cs",
    },
    {
        "id": "law",
        "title_kk": "Құқық негіздері",
        "title_ru": "Основы права",
        "folders": ["ҚҰҚЫҚ НЕГІЗДЕРІ 7-11"],
        "grades": [9, 10, 11],
        "ocr_map": {
            (11, "ru"): ("law_g11_ru.txt", "11 кл. · Мектеп (2025) · А. Ибраева"),
        },
        "pdf_map": {},
        "visual_mode": "law",
    },
    {
        "id": "kazakh_lang",
        "title_kk": "Қазақ тілі",
        "title_ru": "Казахский язык",
        "folders": ["ҚАЗАҚ ТІЛІ"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {},
        "pdf_map": {},
        "visual_mode": "lang",
    },
    {
        "id": "kazakh_literature",
        "title_kk": "Қазақ әдебиеті",
        "title_ru": "Казахская литература",
        "folders": ["ҚАЗАҚ ӘДЕБИЕТІ"],
        "grades": [5, 6, 8, 9, 10, 11],
        "ocr_map": {},
        "pdf_map": {},
        "visual_mode": "kz_lit",
    },
    {
        "id": "russian_lang",
        "title_kk": "Орыс тілі",
        "title_ru": "Русский язык",
        "folders": ["ОРЫС ТІЛІ ЖӘНЕ ӘДЕБИЕТІ"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {
            (7, "ru"): ("russian_lang_g07_ru.txt", "7 кл. · Мектеп (2025) · З. Сабитова"),
        },
        "pdf_map": {
            (6, "kk"): ("russian_g06_kk.txt", "6 сынып · Арман-ПВ (2018) · Б. Исмагулова"),
            (8, "kk"): ("russian_g08_kk.txt", "8 сынып · Арман-ПВ (2018) · Б. Исмагулова"),
        },
        "file_filter": "lang",
        "visual_mode": "lang",
    },
    {
        "id": "russian_literature",
        "title_kk": "Орыс әдебиеті",
        "title_ru": "Русская литература",
        "folders": ["ОРЫС ТІЛІ ЖӘНЕ ӘДЕБИЕТІ"],
        "grades": [5, 6, 7, 8, 9, 10, 11],
        "ocr_map": {
            (7, "ru"): ("russian_lit_g07_ru.txt", "7 кл. · Мектеп (2025) · Н. Локтионова"),
        },
        "pdf_map": {
            (10, "ru"): ("russian_g10_ru_pdf.txt", "10 кл. · Алматыкітап (2019) · А. Султанова"),
            (11, "ru"): ("russian_g11_ru_pdf.txt", "11 кл. · Алматыкітап (2020) · С. Абишева"),
        },
        "file_filter": "lit",
        "visual_mode": "world_lit",
    },
]

# Authors of Russian Literature vs Russian Language in the combined folder
RU_LIT_AUTHORS = ("сафронова", "локтионова", "никитина", "шашкина", "султанова", "абишева", "ашимбетова", "бодрова", "капенова")
RU_LANG_AUTHORS = ("сабитова", "салханова", "жанпейс", "исмагулова", "кабдулова", "аульбекова", "мухамадиев")

# ───────────────────────── Text Extraction & Cleaning Helpers ─────────────────────────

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
    try:
        with zipfile.ZipFile(epub_path, "r") as zf:
            names = zf.namelist()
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
                    if len(txt) >= 35:
                        chunks.append(txt)
                except Exception:
                    continue
    except Exception:
        return ""
    return "\n\n".join(chunks)


def dehyphenate_and_clean(raw: str) -> str:
    # Strip PDF/OCR stray control characters (\x00-\x1f except \n, \r, \t)
    raw = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", raw)
    # Remove page markers from OCR / pdf-parse
    text = re.sub(r"---\s*PAGE\s+\d+[^\n]*---", "\n", raw)
    text = re.sub(r"--\s*\d+\s+of\s+\d+\s*--", "\n", text)
    text = re.sub(r"===\s*FILE:[^\n]*===", "\n", text)
    # Remove running OCR noise headers like "Раздел цивип„п" or bare page digits
    lines = []
    for line in text.splitlines():
        s = re.sub(r"[ \t\u00a0]+", " ", line).strip()
        if not s:
            continue
        if re.match(r"^\d{1,3}$", s):
            continue
        if re.match(r"^(?:Раздел\s+(?:Ц|Ш|цивип|I+V?)\.?|ISBN|УДК|ББК|©|ТОО\s+«|Алматыкітап|Мектеп\s+\d{4})$", s, re.I):
            continue
        if len(s) <= 2 and not re.match(r"^[А-ЯA-Z0-9]$", s):
            continue
        lines.append(s)

    # Re-join soft-hyphenated words across line wraps
    joined = []
    for s in lines:
        if joined and joined[-1].endswith("-") and len(joined[-1]) >= 4 and re.match(r"^[а-яәғқңөұүһіёa-z]", s):
            joined[-1] = joined[-1][:-1] + s
        else:
            joined.append(s)

    out = "\n".join(joined)
    # Also fix inline soft-hyphen OCR glitches like "взаимодей- ствие"
    out = re.sub(r"([а-яәғқңөұүһіёa-z]{3,})-\s+([а-яәғқңөұүһіёa-z]{2,})", r"\1\2", out)
    # Fix OCR garbled quotes/dots
    out = out.replace("„", "\"").replace("‟", "\"")
    return out


def label_from_filename(fname: str, grade: int, lang: str) -> str:
    base = Path(fname).stem
    base = re.sub(r"^Grade\d+_(KAZAKH|RUSSIAN)_", "", base, flags=re.I)
    parts = [p for p in base.replace("_", " ").split(" ") if p]
    yr = next((p for p in parts if re.match(r"^20\d\d$", p)), "")
    pub = next((p for p in parts if any(k in p.lower() for k in ("атамұра", "мектеп", "алматыкітап", "арман", "келешек", "көкжиек"))), "")
    grade_str = f"{grade}-сынып" if lang == "kk" else f"{grade} кл."
    clean_desc = " ".join(parts[:6])
    if pub and yr:
        return f"{grade_str} · {pub} ({yr}) · {clean_desc}"[:92]
    return f"{grade_str} · {clean_desc}"[:92]


# ───────────────────────── Smart Paragraph Splitting ─────────────────────────

CHAPTER_RE = re.compile(
    r"^(?:[IVX]+\s*[-]?\s*(?:ТАРАУ|БӨЛІМ|ГЛАВА|РАЗДЕЛ)|(?:ТАРАУ|БӨЛІМ|ГЛАВА|РАЗДЕЛ)\s*[0-9IVX]+)[.:\s–—-]*(.*)$",
    re.I,
)

# Handles: "§ 12. Title", "§12–13 Title", "12-параграф. Title", "1.2. Title", "Сабақ 5.", "Урок 5.", and OCR "S12. Title" / "$12." / "51—2."
PARA_CLEAN_RE = re.compile(
    r"^(?:§\s*(\d{1,2}(?:[-–—]\d{1,2})?)\.?|(\d{1,2})\s*[-–]?\s*параграф\.?|(?:Сабақ|Урок|Тақырып|Тема)\s+(\d{1,2}(?:[-–—]\d{1,2})?)\.?)\s*(.*)$",
    re.I,
)
# Handles OCR'd § ("S1—2.", "$4,", "51—2. Title", "5 15—16.") BOTH inline and on its own line!
PARA_OCR_RE = re.compile(
    r"^(?:[§$S]|5(?=\s*\d{1,2}\s*[-–—]\s*\d{1,2})|5(?=\d{1,2}[.,]))\s*(\d{1,2}(?:\s*[-–—]\s*\d{1,2})?)[.,]?\s*(.*)$"
)
PARA_DECIMAL_RE = re.compile(
    r"^(\d{1,2}\.\d{1,2})\.?\s+([А-ЯӘҒҚҢӨҰҮҺІЁA-Z][а-яәғқңөұүһіёa-zА-ЯӘҒҚҢӨҰҮҺІЁA-Z\s,«»\"'–—-]{6,95})$"
)

SKIP_TITLE_RE = re.compile(
    r"^(?:мазмұны|содержание|оглавление|глоссарий|терминдер сөздігі|словарь терминов|әдебиеттер|литература|қосымша|приложение|жауаптар|ответы|алғы сөз|предисловие|кіріспе|шартты белгілер|условные обозначения|на этом уроке|егер де|квадраты:|та көрсетілгендей|упражнение|жаттығу|тапсырма|задание|решите|вычислите|есептеңіз|орындаңыз)\b",
    re.I,
)


def is_clean_title(t: str) -> bool:
    if not t or len(t) < 5 or len(t) > 125:
        return False
    if SKIP_TITLE_RE.match(t):
        return False
    if not re.match(r"^[А-ЯӘҒҚҢӨҰҮҺІЁA-Z«\"(]", t):
        return False
    # Reject homework/exercise lines, TOC dot-leaders, publisher watermarks, author lists, or sentence fragments
    if re.search(r"(?:\.{4,}|\b[1-5]\)|;|[?]$|доктор\s+\w+\s+наук|профессор|Атамұра|Алматыкітап|Мектеп\s+20\d\d|БАСПАСЫ|УДК|ББК|ISBN|общеобразоват\.|Ойыңды тұжырымда|Өзіңді тексер|^Ойлан$|^[АӘБВГ]\s+[А-ЯӘҒҚҢӨҰҮҺІ«]|көрсетіңдер|табыңдар|түсіндіріңдер|жауап беріңдер)", t, re.I):
        return False
    if re.match(r"^[А-ЯЁ]\.\s*[А-ЯЁ]\.\s+[А-ЯЁ][а-яё]+,", t):
        return False
    return True


def is_garbage_sentence(s: str) -> bool:
    if len(s) < 28 or len(s) > 340:
        return True
    if re.search(r"ISBN|УДК|ББК|http://|https://|www\.|@|©|Редактор|Корректор|Художник|Верстка|Тираж|подписано в печать|условные обозначения|доктор\s+\w+\s+наук|кандидат\s+\w+\s+наук|шартты белгілер", s, re.I):
        return True
    if re.match(r"^(?:Сурет|Рис\.|Таблица|Кесте|Жаттығу|Упражнение|Тапсырма|Задание|Сұрақтар|Вопросы|№\s*\d+|П\.\s*\d+)\b", s, re.I):
        return True
    letters = len(re.findall(r"[а-яәғқңөұүһіёa-z]", s, re.I))
    if letters < len(s) * 0.48:
        return True
    return False


def split_raw_paragraphs(text: str, is_ocr: bool, grade: int, lang: str, max_paras: int = 34):
    cleaned = dehyphenate_and_clean(text)
    lines = [l.strip() for l in cleaned.splitlines() if l.strip()]

    # Trim front-matter colophon/preface (first 8% if no § yet, skip title pages)
    cut_start = int(len(lines) * 0.82)
    for i in range(cut_start, len(lines)):
        if re.match(r"^(?:МАЗМҰНЫ|СОДЕРЖАНИЕ|ОГЛАВЛЕНИЕ|СПИСОК\s+.*ЛИТЕРАТУР|ПАЙДАЛАНЫЛҒАН\s+ӘДЕБИЕТ)", lines[i], re.I):
            lines = lines[:i]
            break

    # Check if this book actually uses § / OCR-§ / Параграф headings; ONLY enable decimal headings if NOT!
    has_para_markers = sum(
        1 for l in lines
        if (PARA_CLEAN_RE.match(l) and len(l) <= 165) or (is_ocr and PARA_OCR_RE.match(l) and len(l) <= 155)
    ) >= 5

    buckets = []
    cur_chapter = f"{grade}-сынып · Негізгі бөлім" if lang == "kk" else f"{grade} класс · Основной раздел"
    cur_num = None
    cur_title = ""
    cur_lines = []

    for line in lines:
        cm = CHAPTER_RE.match(line)
        if cm and 6 <= len(line) <= 125:
            ch_txt = re.sub(r"\s+", " ", line).strip(" .:-–—")
            if is_clean_title(ch_txt):
                cur_chapter = ch_txt[:95]
            continue

        m = PARA_CLEAN_RE.match(line)
        num = None
        title = ""
        if m and len(line) <= 165:
            num = (m.group(1) or m.group(2) or m.group(3) or "").strip()
            title = (m.group(4) or "").strip(" .:-–—")
        elif is_ocr:
            mo = PARA_OCR_RE.match(line)
            if mo and len(line) <= 155:
                cand_n = mo.group(1).strip()
                cand_t = (mo.group(2) or "").strip(" .:-–—")
                if not cand_t or is_clean_title(cand_t):
                    num = cand_n
                    title = cand_t
        if num is None and not has_para_markers:
            md = PARA_DECIMAL_RE.match(line)
            if md and is_clean_title(md.group(2).strip()):
                num = md.group(1).strip()
                title = md.group(2).strip(" .:-–—")

        if num is not None:
            if cur_num is not None and len(" ".join(cur_lines)) >= 240:
                buckets.append((cur_num, cur_title, cur_chapter, cur_lines))
            cur_num = num.replace("—", "–").replace("-", "–")
            cur_title = title if is_clean_title(title) else ""
            cur_lines = []
        else:
            if cur_num is not None and not cur_title and is_clean_title(line):
                cur_title = line.strip(" .:-–—")
            else:
                cur_lines.append(line)

    if cur_num is not None and len(" ".join(cur_lines)) >= 240:
        buckets.append((cur_num, cur_title, cur_chapter, cur_lines))

    # Filter TOC/Glossary junk and deduplicate by paragraph number keeping richest body
    dedup = {}
    for num, title, chap, body_lines in buckets:
        t_clean = re.sub(r"\s+", " ", title).strip(" .:-–—")
        if not is_clean_title(t_clean):
            # Try finding first clean short title line inside body_lines[:6]
            t_clean = next((l.strip(" .:-–—") for l in body_lines[:6] if is_clean_title(l.strip(" .:-–—")) and len(l) <= 95), "")
        if not t_clean:
            continue
        body_text = " ".join(body_lines)
        if len(body_text) < 260:
            continue
        key = num
        if key not in dedup or len(body_text) > len(" ".join(dedup[key][3])):
            dedup[key] = (num, t_clean[:115], chap, body_lines)

    ordered = sorted(
        dedup.values(),
        key=lambda x: (
            int(re.match(r"(\d+)", x[0]).group(1)) if re.match(r"(\d+)", x[0]) else 999,
            int(re.search(r"\.(\d+)", x[0]).group(1)) if re.search(r"\.(\d+)", x[0]) else 0,
        ),
    )

    # Fallback: skip front matter (first 30 lines) and split cleanly into thematic units
    if len(ordered) < 5:
        ordered = []
        buf = []
        wcount = 0
        idx = 1
        chap = cur_chapter
        body_start = min(35, len(lines) // 10)
        for line in lines[body_start:]:
            cm = CHAPTER_RE.match(line)
            if cm and is_clean_title(line):
                chap = line.strip(" .:-–—")[:95]
            buf.append(line)
            wcount += len(line.split())
            if wcount >= 680:
                cand_title = next(
                    (l.strip(" .:-–—")[:105] for l in buf[:20] if is_clean_title(l.strip(" .:-–—")) and 10 <= len(l) <= 95),
                    f"{'Тақырып' if lang == 'kk' else 'Тема'} {idx}",
                )
                ordered.append((str(idx), cand_title, chap, buf))
                buf = []
                wcount = 0
                idx += 1
                if idx > max_paras:
                    break
        if buf and wcount >= 180 and len(ordered) < max_paras:
            cand_title = next(
                (l.strip(" .:-–—")[:105] for l in buf[:20] if is_clean_title(l.strip(" .:-–—")) and 10 <= len(l) <= 95),
                f"{'Тақырып' if lang == 'kk' else 'Тема'} {idx}",
            )
            ordered.append((str(idx), cand_title, chap, buf))

    return ordered[:max_paras]


# ───────────────────────── Knowledge Structuring (TopicWorkspace Format!) ─────────────────────────

DATE_PATTERNS = [
    re.compile(r"\b(б\.?\s*з\.?\s*б\.?\s*\d{1,4}(?:[-–]\d{1,4})?\s*(?:ж\.?|жж\.?|ғ\.?|ғғ\.?|мыңж\.?))", re.I),
    re.compile(r"\b(\d{3,4}(?:[-–]\d{2,4})?\s*(?:ж\.|жж\.|жылы|жылдары|г\.|гг\.|году|годах))", re.I),
    re.compile(r"\b([IVX]{1,4}(?:[-–][IVX]{1,4})?\s*(?:ғ\.|ғғ\.|ғасыр|в\.|вв\.|век|века|веке))", re.I),
    re.compile(r"\b(\d{1,4}\s*г\.\s*до\s*н\.\s*э\.)", re.I),
]

TERM_PATTERNS = [
    re.compile(r"^([А-ЯӘҒҚҢӨҰҮҺІЁA-Z][а-яәғқңөұүһіёa-z\- ]{2,30}?)\s+[—–]\s+((?:бұл\s+|это\s+)?[^.!?]{18,155})"),
    re.compile(r"^([А-ЯӘҒҚҢӨҰҮҺІЁA-Z][а-яәғқңөұүһіёa-z\- ]{2,30}?)\s+деп\s+([^.!?]{18,145}?аталады)", re.I),
    re.compile(r"^([А-ЯӘҒҚҢӨҰҮҺІЁA-Z][а-яәғқңөұүһіёa-z\- ]{2,30}?)\s+называется\s+([^.!?]{18,145})", re.I),
]

FORMULA_RE = re.compile(
    r"\b([A-Za-zА-Яа-я]{1,4}(?:\([A-Za-z0-9]\))?\s*=\s*[A-Za-z0-9α-ωΑ-ΩΔπ√²³·*/+\-^()_ ]{2,36})\b"
)


def bold_key_tokens(text: str, terms: list, dates: list) -> str:
    """Highlight key terms, dates, and quoted names with **bold** for readability & Active Recall."""
    out = text
    # Bold quoted concepts «...»
    out = re.sub(r"(«[^»]{3,42}»)", r"**\1**", out)
    # Bold key dates
    for dp in DATE_PATTERNS[:2]:
        out = dp.sub(r"**\1**", out)
    # Bold first occurrence of each extracted term
    for term, _ in terms[:6]:
        if len(term) >= 4 and f"**{term}**" not in out:
            out = re.sub(rf"(?<!\*)\b({re.escape(term)})\b(?!\*)", r"**\1**", out, count=1, flags=re.I)
    # Clean accidental nested ****
    out = re.sub(r"\*{3,}", "**", out)
    return out


def extract_terms(sentences: list) -> list:
    found = []
    seen = set()
    for s in sentences:
        for pat in TERM_PATTERNS:
            m = pat.search(s)
            if m:
                term = m.group(1).strip(" «»\"'(),:;.")
                defn = m.group(2).strip(" ,:;.")
                if 3 <= len(term) <= 32 and len(term.split()) <= 3 and 16 <= len(defn) <= 160 and term.lower() not in seen:
                    if not re.match(r"^(Бұл|Это|Ол|Он|Она|Они|Мысалы|Например|Бірақ|Однако|Егер|Если|Также|Сондай|Кроме|После|Перед|Через)\b", term, re.I):
                        seen.add(term.lower())
                        found.append([term, defn[0].upper() + defn[1:]])
                        break
        if len(found) >= 6:
            break
    return found


def extract_dates(sentences: list) -> list:
    found = []
    seen = set()
    for s in sentences:
        for pat in DATE_PATTERNS:
            m = pat.search(s)
            if m:
                dt = re.sub(r"\s+", " ", m.group(1)).strip(" ,;.")
                # Skip unlikely years (> 2030 or tiny numbers)
                ym = re.search(r"\d{3,4}", dt)
                if ym and int(ym.group(0)) > 2028:
                    continue
                if dt.lower() not in seen:
                    seen.add(dt.lower())
                    ev = s.strip()
                    if len(ev) > 135:
                        ev = ev[:132].rsplit(" ", 1)[0] + "…"
                    found.append([dt, ev])
                    break
        if len(found) >= 7:
            break
    return found


def extract_formulas(text: str) -> list:
    found = []
    seen = set()
    for m in FORMULA_RE.finditer(text):
        f = re.sub(r"\s+", " ", m.group(1)).strip(" .,;:")
        if len(f) < 5 or len(f) > 38:
            continue
        if not re.search(r"[A-Za-zΔπ√]", f):
            continue
        if f not in seen:
            seen.add(f)
            found.append(f)
        if len(found) >= 5:
            break
    return found


def pick_subject_visual(visual_mode: str, title: str, body: str, dates: list, terms: list, formulas: list, lang: str):
    low = (title + " " + body[:3500]).lower()

    # 1) Kazakhstan Interactive Map (History of KZ, Geography, Kazakh Lit)
    if visual_mode in ("kz_history", "geography", "kz_lit"):
        kz_hits = []
        for label, kws, x, y, note, tag in KZ_ATLAS:
            if any(k in low for k in kws):
                kz_hits.append({"label": label, "x": x, "y": y, "note": note, "tag": tag})
        if visual_mode == "kz_history" or (visual_mode == "geography" and len(kz_hits) >= 2) or (visual_mode == "kz_lit" and len(kz_hits) >= 1):
            if len(kz_hits) < 2 and visual_mode == "kz_history":
                # Guarantee rich Kazakhstan historical reference points when paragraph discusses general KZ history
                defaults = [
                    {"label": "Түркістан", "x": 48, "y": 79, "note": "Қазақ хандығының саяси әрі рухани орталығы.", "tag": "Астана"},
                    {"label": "Астана", "x": 56, "y": 26, "note": "Тәуелсіз Қазақстанның астанасы (1997 ж. бері).", "tag": "Астана"},
                    {"label": "Алматы", "x": 77, "y": 74, "note": "Жетісу өңірінің басты ғылыми-мәдени орталығы.", "tag": "Жетісу"},
                ]
                for d in defaults:
                    if not any(h["label"] == d["label"] for h in kz_hits):
                        kz_hits.append(d)
                    if len(kz_hits) >= 3:
                        break
            if kz_hits:
                routes = []
                if len(kz_hits) >= 2:
                    routes.append([[m["x"], m["y"]] for m in kz_hits[:4]])
                return {
                    "kind": "map",
                    "region": "kazakhstan",
                    "markers": kz_hits[:7],
                    "routes": routes,
                    "caption": (f"Интерактивті Қазақстан картасы · {title[:55]}" if lang == "kk" else f"Интерактивная карта Казахстана · {title[:55]}"),
                }

    # 2) World Interactive Map (World History, Geography, World/Russian Lit)
    if visual_mode in ("world_history", "geography", "world_lit"):
        w_hits = []
        for label, kws, x, y, note, tag in WORLD_ATLAS:
            if any(k in low for k in kws):
                w_hits.append({"label": label, "x": x, "y": y, "note": note, "tag": tag})
        if visual_mode in ("world_history", "geography") and len(w_hits) == 0:
            w_hits = [
                {"label": "Қазақстан", "x": 67, "y": 31, "note": "Еуразия орталығы, Орталық Азия.", "tag": "Орталық Азия"},
                {"label": "Еуропа", "x": 49, "y": 26, "note": "Батыс және Орталық Еуропа өңірі.", "tag": "Еуропа"},
                {"label": "Шығыс Азия", "x": 80, "y": 39, "note": "Қытай мен Жапония өркениеттері.", "tag": "Азия"},
            ]
        if w_hits:
            routes = [[[m["x"], m["y"]] for m in w_hits[:4]]] if len(w_hits) >= 2 else []
            return {
                "kind": "map",
                "region": "world",
                "markers": w_hits[:7],
                "routes": routes,
                "caption": (f"Интерактивті әлем картасы · {title[:55]}" if lang == "kk" else f"Интерактивная карта мира · {title[:55]}"),
            }

    # 3) Chemistry — Rotatable 3D Molecules!
    if visual_mode == "chemistry":
        mol_rules = [
            ("H2O", ["су ", "вода", "h2o", "ерітінді", "раствор", "гидролиз"]),
            ("CO2", ["көмірқышқыл", "углекисл", "co2", "көміртек", "углерод"]),
            ("CH4", ["метан", "алкан", "ch4", "көмірсутек", "углеводород"]),
            ("C2H4", ["этилен", "алкен", "c2h4", "полимер"]),
            ("C2H2", ["ацетилен", "алкин", "c2h2"]),
            ("C6H6", ["бензол", "арен", "аромат", "c6h6"]),
            ("NH3", ["аммиак", "nh3", "азот", "тыңайтқыш"]),
            ("HCl", ["қышқыл", "кислот", "hcl", "хлор", "галоген"]),
            ("NaCl", ["тұз", "соль", "nacl", "иондық", "ионная", "натрий"]),
            ("O2", ["оттек", "кислород", "тотығу", "окислен", "жану"]),
            ("H2", ["сутек", "водород", "тотықсызд", "восстанов"]),
        ]
        for mol, kws in mol_rules:
            if any(k in low for k in kws):
                return {
                    "kind": "molecule",
                    "name": mol,
                    "caption": f"3D молекула ({mol}) — {'айналдырып көр' if lang == 'kk' else 'вращай пальцем/мышью'}",
                }
        return {"kind": "anim", "preset": "atom", "caption": "Атом құрылысы мен химиялық байланыс" if lang == "kk" else "Строение атома и химическая связь"}

    # 4) Math & Geometry — Rotatable 3D Solids + Interactive Function Plots!
    if visual_mode == "math":
        solid_rules = [
            ("sphere", ["сфера", "шар", "шеңбер", "окружност"]),
            ("cone", ["конус"]),
            ("cylinder", ["цилиндр"]),
            ("pyramid4", ["пирамида"]),
            ("tetra", ["тетраэдр"]),
            ("prism6", ["призма", "көпжақ", "многогранник"]),
            ("cuboid", ["параллелепипед", "тіктөртбұрыш"]),
            ("cube", ["куб", "текше", "көлем", "объем", "стереометр"]),
        ]
        for shape, kws in solid_rules:
            if any(k in low for k in kws):
                return {
                    "kind": "solid",
                    "shape": shape,
                    "caption": f"Интерактивті 3D фигура · {title[:52]}" if lang == "kk" else f"Интерактивная 3D фигура · {title[:52]}",
                }
        if any(k in low for k in ("квадрат", "парабол", "дискриминант", "x²")):
            return {
                "kind": "plot",
                "fn": "a*x^2 + c",
                "params": [{"name": "a", "min": -2, "max": 3, "value": 1, "step": 0.5}, {"name": "c", "min": -3, "max": 3, "value": 0, "step": 0.5}],
                "caption": "Квадраттық функция графигі (параметрлерді жылжыт)" if lang == "kk" else "График квадратичной функции (двигай ползунки)",
            }
        if any(k in low for k in ("синус", "косинус", "тригонометр", "sin", "cos")):
            return {
                "kind": "plot",
                "fn": ["a*sin(x)", "cos(x)"],
                "params": [{"name": "a", "min": 0.5, "max": 2.5, "value": 1, "step": 0.5}],
                "caption": "Тригонометриялық функциялар y = a·sin(x) және cos(x)" if lang == "kk" else "Тригонометрические функции y = a·sin(x) и cos(x)",
            }
        return {
            "kind": "plot",
            "fn": "k*x + b",
            "params": [{"name": "k", "min": -3, "max": 3, "value": 1, "step": 0.5}, {"name": "b", "min": -3, "max": 3, "value": 1, "step": 0.5}],
            "caption": "Сызықтық тәуелділік графигі y = kx + b" if lang == "kk" else "Интерактивный график y = kx + b",
        }

    # 5) Physics — Animated Labs & Plots
    if visual_mode == "physics":
        if any(k in low for k in ("толқын", "волна", "тербеліс", "колебан", "оптика", "жарық", "свет", "дыбыс", "звук")):
            return {"kind": "anim", "preset": "wave", "caption": "Толқын және тербеліс моделі" if lang == "kk" else "Модель колебаний и волн"}
        if any(k in low for k in ("маятник", "серіппе", "пружин")):
            return {"kind": "anim", "preset": "pendulum", "caption": "Маятник тербелісі" if lang == "kk" else "Колебания маятника"}
        if any(k in low for k in ("гравитац", "тартылыс", "планет", "орбит", "ғарыш", "кеплер")):
            return {"kind": "anim", "preset": "orbit", "caption": "Гравитациялық орбита қозғалысы" if lang == "kk" else "Орбитальное движение"}
        if any(k in low for k in ("атом", "ядро", "квант", "радиоакт", "электрон", "электр", "ток")):
            return {"kind": "anim", "preset": "atom", "caption": "Атом және зарядталған бөлшектер" if lang == "kk" else "Атом и заряженные частицы"}
        if any(k in low for k in ("еркін түсу", "падени", "ауырлық", "тяжест")):
            return {"kind": "anim", "preset": "fall", "caption": "Еркін түсу үдеуі (g ≈ 9,8 м/с²)" if lang == "kk" else "Свободное падение (g ≈ 9,8 м/с²)"}
        if any(k in low for k in ("шеңбер", "окружн", "айнал", "вращен")):
            return {"kind": "anim", "preset": "circle", "caption": "Шеңбер бойымен қозғалыс" if lang == "kk" else "Движение по окружности"}
        return {"kind": "anim", "preset": "motion", "caption": f"Физикалық модель · {title[:48]}" if lang == "kk" else f"Физическая модель · {title[:48]}"}

    # 6) Biology — Cell, DNA, Layers
    if visual_mode == "biology":
        if any(k in low for k in ("днқ", "днк", "рнқ", "рнк", "ген", "хромосом", "тұқым", "наследств", "мутац", "селекц")):
            return {"kind": "anim", "preset": "dna", "caption": "ДНҚ қос спиралі және генетика" if lang == "kk" else "Двойная спираль ДНК и генетика"}
        if any(k in low for k in ("жасуша", "клетк", "органоид", "митоз", "мейоз", "фотосинтез", "бактери", "вирус")):
            return {"kind": "anim", "preset": "cell", "caption": "Жасуша құрылысы мен органоидтары" if lang == "kk" else "Строение клетки и органоиды"}
        return {"kind": "anim", "preset": "layers", "caption": "Биологиялық жүйелердің деңгейлері" if lang == "kk" else "Уровни организации живой природы"}

    # 7) Law, CS, Languages
    if visual_mode == "law":
        return {"kind": "anim", "preset": "scales", "caption": "Құқық пен әділеттілік теңгерімі" if lang == "kk" else "Баланс права и справедливости"}
    if visual_mode == "cs":
        return {"kind": "anim", "preset": "code", "caption": f"Алгоритм және код құрылымы · {title[:44]}" if lang == "kk" else f"Алгоритм и структура кода · {title[:44]}"}
    if dates and len(dates) >= 2:
        return {"kind": "timeline", "events": dates[:6], "caption": "Хронологиялық сызық" if lang == "kk" else "Хронологическая лента"}
    return {"kind": "anim", "preset": "book", "caption": title[:62]}


def build_rich_locale(
    subject_id: str,
    visual_mode: str,
    grade: int,
    lang: str,
    num: str,
    title: str,
    chapter: str,
    body_lines: list,
    source_book: str,
):
    full_body = " ".join(body_lines)
    raw_sents = re.split(r"(?<=[.!?])\s+", full_body)
    sentences = [s.strip() for s in raw_sents if not is_garbage_sentence(s.strip())]
    if len(sentences) < 4:
        # Relax slightly for concise math/grammar paragraphs
        sentences = [s.strip() for s in raw_sents if 20 <= len(s.strip()) <= 360 and not re.search(r"ISBN|УДК|ББК", s, re.I)]
    if not sentences:
        sentences = [full_body[:600].strip() or title]

    terms = extract_terms(sentences)
    dates = extract_dates(sentences)
    formulas = extract_formulas(full_body) if visual_mode in ("physics", "math", "chemistry", "cs") else []

    # 1) Plain-language «Ең бастысы» (3–5 crisp high-yield takeaways)
    takeaway_pool = []
    # Prioritize definitions, date sentences, and core declarative statements
    for s in sentences:
        if any(k in s.lower() for k in ("—", "–", "деп аталады", "называется", "болып табылады", "является", "негізгі", "основн", "заң", "закон")) or any(dp.search(s) for dp in DATE_PATTERNS[:2]):
            if s not in takeaway_pool:
                takeaway_pool.append(s)
        if len(takeaway_pool) >= 4:
            break
    for s in sentences:
        if len(takeaway_pool) >= 4:
            break
        if s not in takeaway_pool and len(s) >= 45:
            takeaway_pool.append(s)
    key_takeaways = [bold_key_tokens(s, terms, dates) for s in takeaway_pool[:4]]

    # 2) Build 2–3 crisp, readable textbook sections (concise plain-language study format, zero bloated dumps!)
    usable = sentences[:18]
    n_secs = 3 if len(usable) >= 10 else (2 if len(usable) >= 5 else 1)
    chunk_size = max(1, (len(usable) + n_secs - 1) // n_secs)

    sec_headings_kk = [
        ("Тақырыптың негізгі мазмұны", "Басты ұғымдар мен түсіндірме"),
        ("Негізгі деректер мен заңдылықтар", "Себеп-салдарлық байланыстар және талдау"),
        ("Қорытынды және ҰБТ-дағы маңызы", "Есте сақтауға тиіс түйінді ойлар"),
    ]
    sec_headings_ru = [
        ("Основная теория простым языком", "Ключевые понятия и суть темы"),
        ("Главные факты и закономерности", "Причинно-следственные связи и примеры"),
        ("Итоги параграфа и разбор для ЕНТ", "Важные акценты для запоминания"),
    ]
    heading_presets = sec_headings_kk if lang == "kk" else sec_headings_ru

    main_visual = pick_subject_visual(visual_mode, title, full_body, dates, terms, formulas, lang)
    timeline_visual = (
        {
            "kind": "timeline",
            "events": dates[:6],
            "caption": f"§{num} хронологиясы" if lang == "kk" else f"Хронология §{num}",
        }
        if len(dates) >= 2 and main_visual.get("kind") != "timeline"
        else None
    )

    sections = []
    for si in range(n_secs):
        sl = usable[si * chunk_size : (si + 1) * chunk_size]
        if not sl:
            continue
        # Format into crisp 2-sentence paragraphs separated by blank lines
        paras_fmt = []
        for pi in range(0, len(sl), 2):
            pair_txt = " ".join(sl[pi : pi + 2])
            paras_fmt.append(bold_key_tokens(pair_txt, terms, dates))
        sec_text = "\n\n".join(paras_fmt)
        h_title, h_sub = heading_presets[min(si, len(heading_presets) - 1)]
        if si == 0:
            h_title = title[:88]

        sec_obj = {
            "heading": h_title,
            "subheading": h_sub,
            "text": sec_text,
            "sourceRef": f"{source_book}, §{num}",
        }
        if si == 0:
            if main_visual:
                sec_obj["visual"] = main_visual
            if terms:
                sec_obj["terms"] = terms[:5]
            if formulas:
                sec_obj["formulas"] = formulas[:4]
        if si == 1 or n_secs == 1:
            if dates:
                sec_obj["dates"] = dates[:6]
            if timeline_visual:
                sec_obj["visual"] = timeline_visual
            # Build a scannable comparison/reference table when we have terms or dates
            if len(terms) >= 3:
                sec_obj["table"] = {
                    "caption": f"§{num} негізгі терминдер кестесі" if lang == "kk" else f"Сводная таблица понятий §{num}",
                    "headers": ["Термин", "Мағынасы"] if lang == "kk" else ["Понятие", "Значение"],
                    "rows": [[f"**{t}**", d] for t, d in terms[:5]],
                }
            elif len(dates) >= 3:
                sec_obj["table"] = {
                    "caption": f"§{num} маңызды даталар кестесі" if lang == "kk" else f"Хронологическая таблица §{num}",
                    "headers": ["Дата / Кезең", "Оқиға"] if lang == "kk" else ["Дата / Период", "Событие"],
                    "rows": [[f"**{d}**", e] for d, e in dates[:5]],
                }
        if si == n_secs - 1:
            rem = [s for s in takeaway_pool[:3]]
            if rem:
                sec_obj["remember"] = rem
        sections.append(sec_obj)

    # 3) Meaningful JUZ40-style 01..N Fact-Bank (real exam prompts -> **bold** answers)
    fact_bank = []
    fact_rows_rag = []
    for t_name, t_def in terms[:5]:
        q_txt = f"«{t_name}» ұғымы нені білдіреді?" if lang == "kk" else f"Что означает понятие «{t_name}»?"
        fact_bank.append([q_txt, f"**{t_def}**"])
        fact_rows_rag.append({"no": f"{len(fact_bank):02d}", "prompt": q_txt, "answer": t_def, "sourceRef": f"{source_book}, §{num}"})
    for dt, ev in dates[:5]:
        q_txt = f"{dt} — қандай тарихи оқиға болды?" if lang == "kk" else f"{dt} — какое событие произошло?"
        fact_bank.append([q_txt, f"**{ev}**"])
        fact_rows_rag.append({"no": f"{len(fact_bank):02d}", "prompt": q_txt, "answer": ev, "sourceRef": f"{source_book}, §{num}"})
    for fm in formulas[:3]:
        q_txt = f"§{num} («{title[:42]}») негізгі формуласы:" if lang == "kk" else f"Ключевая формула §{num} («{title[:42]}»):"
        fact_bank.append([q_txt, f"**{fm}**"])
        fact_rows_rag.append({"no": f"{len(fact_bank):02d}", "prompt": q_txt, "answer": fm, "sourceRef": f"{source_book}, §{num}"})
    # Fill remaining facts up to 8 from high-yield sentences with smart cloze/context prompt
    for s in takeaway_pool + sentences[:10]:
        if len(fact_bank) >= 8:
            break
        if any(s[:40] in fb[1] for fb in fact_bank):
            continue
        words = s.split()
        lead = " ".join(words[:5]).rstrip(",;:")
        q_txt = f"«{lead}…» — оқулық бойынша нақты дерек:" if lang == "kk" else f"«{lead}…» — точный факт из учебника:"
        fact_bank.append([q_txt, f"**{s}**"])
        fact_rows_rag.append({"no": f"{len(fact_bank):02d}", "prompt": q_txt, "answer": s, "sourceRef": f"{source_book}, §{num}"})

    # 4) Exam Tips
    exam_tips = []
    if terms:
        exam_tips.append(
            f"ҰБТ-да «{terms[0][0]}» терминінің нақты анықтамасы жиі кездеседі."
            if lang == "kk"
            else f"На ЕНТ часто проверяют точное определение понятия «{terms[0][0]}»."
        )
    if dates:
        exam_tips.append(
            f"Хронологияға мән бер: {dates[0][0]} және байланысты оқиғаларды ретімен есте сақта."
            if lang == "kk"
            else f"Обрати внимание на хронологию: запомни дату {dates[0][0]} и её причинно-следственную связь."
        )
    if formulas:
        exam_tips.append(
            f"Есептерде {formulas[0]} формуласы мен ХБЖ (SI) өлшем бірліктерін мұқият тексер."
            if lang == "kk"
            else f"В расчётных задачах проверяй формулу {formulas[0]} и единицы измерения СИ."
        )
    if not exam_tips:
        exam_tips.append(
            f"«{title[:60]}» тақырыбы бойынша «Ең бастысы» және Факт-кестені «Өзіңді тексер» режимінде 1 рет қайтала."
            if lang == "kk"
            else f"Закрепи тему «{title[:60]}» через режим самопроверки и тест в конце параграфа."
        )

    pid = f"{subject_id}-g{grade}-p{re.sub(r'[^0-9a-zA-Z]+', '_', num)}"

    return {
        "id": pid,
        "subject": subject_id,
        "grade": grade,
        "lang": lang,
        "paragraphNum": num,
        "title": title,
        "chapterTitle": chapter,
        "sourceBook": source_book,
        "wordCount": len(full_body.split()),
        "keyTakeaways": key_takeaways,
        "sections": sections,
        "factBank": fact_bank[:7],
        "examTips": exam_tips[:2],
        "terms": terms,
        "dates": dates,
        "formulas": formulas,
        "quiz": [],
    }


def enrich_grade_with_quizzes_and_trainers(grade_items: list, lang: str):
    """
    Generates verified textbook-grounded ҰБТ MCQs (6–8 per §) AND Duolingo LessonBlocks
    using real sibling-paragraph answers from the SAME grade as plausible distractors!
    """
    # Collect pools across the whole grade
    all_terms = []
    all_dates = []
    all_facts = []
    for item in grade_items:
        loc = item[lang]
        for t_name, t_def in loc.get("terms", []):
            all_terms.append((loc["id"], t_name, t_def))
        for dt, ev in loc.get("dates", []):
            all_dates.append((loc["id"], dt, ev))
        for fb_q, fb_a in loc.get("factBank", []):
            clean_a = fb_a.replace("**", "").strip()
            if 18 <= len(clean_a) <= 185:
                all_facts.append((loc["id"], loc["title"], clean_a))

    for item in grade_items:
        loc = item[lang]
        rng = random.Random(int(hashlib.md5(f"{loc['id']}-{lang}".encode()).hexdigest()[:8], 16))
        quiz = []
        used_prompts = set()

        # A) Term definition questions
        for t_name, t_def in loc.get("terms", [])[:3]:
            distractors = [d for pid, tn, d in all_terms if pid != loc["id"] and d != t_def and tn.lower() != t_name.lower()]
            if len(distractors) < 3:
                distractors += [a for pid, _, a in all_facts if pid != loc["id"] and a != t_def]
            distractors = list(dict.fromkeys(distractors))
            if len(distractors) < 3:
                continue
            picked_d = rng.sample(distractors, 3)
            opts = [t_def] + picked_d
            rng.shuffle(opts)
            ans_idx = opts.index(t_def)
            prompt = (
                f"«{t_name}» ұғымының оқулықтағы дұрыс анықтамасын таңдаңыз:"
                if lang == "kk"
                else f"Выберите верное определение понятия «{t_name}» по учебнику:"
            )
            if prompt not in used_prompts:
                used_prompts.add(prompt)
                quiz.append({
                    "id": f"{loc['id']}-{lang}-q{len(quiz)+1}",
                    "text": prompt,
                    "options": opts,
                    "answer": ans_idx,
                    "explanation": f"{t_name} — {t_def} ({loc['sourceBook']}, §{loc['paragraphNum']}).",
                    "difficulty": "easy",
                })

        # B) Date / Chronology questions
        for dt, ev in loc.get("dates", [])[:3]:
            distractors = [d for pid, d, _ in all_dates if pid != loc["id"] and d.lower() != dt.lower()]
            distractors = list(dict.fromkeys(distractors))
            if len(distractors) < 3:
                continue
            picked_d = rng.sample(distractors, 3)
            opts = [dt] + picked_d
            rng.shuffle(opts)
            ans_idx = opts.index(dt)
            ev_masked = ev.replace(dt, "___")
            prompt = (
                f"Оқиға қай кезеңде / жылы болды? «{ev_masked[:135]}»"
                if lang == "kk"
                else f"К какому году / периоду относится событие? «{ev_masked[:135]}»"
            )
            if prompt not in used_prompts:
                used_prompts.add(prompt)
                quiz.append({
                    "id": f"{loc['id']}-{lang}-q{len(quiz)+1}",
                    "text": prompt,
                    "options": opts,
                    "answer": ans_idx,
                    "explanation": f"{dt}: {ev} ({loc['sourceBook']}, §{loc['paragraphNum']}).",
                    "difficulty": "medium",
                })

        # C) Fact verification questions ("Which statement accurately reflects §N <Title>?")
        for idx_f, (_, fb_a) in enumerate(loc.get("factBank", [])):
            if len(quiz) >= 8:
                break
            clean_a = fb_a.replace("**", "").strip()
            if len(clean_a) < 25 or len(clean_a) > 195:
                continue
            distractors = [a for pid, _, a in all_facts if pid != loc["id"] and a != clean_a and abs(len(a) - len(clean_a)) < 120]
            distractors = list(dict.fromkeys(distractors))
            if len(distractors) < 3:
                continue
            picked_d = rng.sample(distractors, 3)
            opts = [clean_a] + picked_d
            rng.shuffle(opts)
            ans_idx = opts.index(clean_a)
            prompt = (
                f"§{loc['paragraphNum']} «{loc['title'][:65]}» тақырыбына сәйкес дұрыс тұжырымды табыңыз ({idx_f+1}):"
                if lang == "kk"
                else f"Какое утверждение верно относится к теме §{loc['paragraphNum']} «{loc['title'][:65]}»? ({idx_f+1})"
            )
            if prompt not in used_prompts:
                used_prompts.add(prompt)
                quiz.append({
                    "id": f"{loc['id']}-{lang}-q{len(quiz)+1}",
                    "text": prompt,
                    "options": opts,
                    "answer": ans_idx,
                    "explanation": f"Дереккөз: {loc['sourceBook']}, §{loc['paragraphNum']}. {clean_a}" if lang == "kk" else f"Источник: {loc['sourceBook']}, §{loc['paragraphNum']}. {clean_a}",
                    "difficulty": "hard" if len(quiz) >= 5 else "medium",
                })

        loc["quiz"] = quiz[:6]


# ───────────────────────── Book Picker per Subject & Grade ─────────────────────────

def find_best_text_epubs(folders: list, grade: int, lang: str, file_filter: str = None):
    lang_dir = "KAZAKH" if lang == "kk" else "RUSSIAN"
    candidates = []
    for folder in folders:
        base = KITAP_ROOT / folder
        if not base.exists():
            continue
        for ep in sorted(base.rglob("*.epub")):
            parts_up = str(ep).upper()
            if lang_dir not in parts_up:
                continue
            gm = re.search(r"Grade(\d+)", ep.name, re.I)
            if not gm or int(gm.group(1)) != grade:
                continue
            lname = ep.name.lower()
            if file_filter == "lit" and any(a in lname for a in RU_LANG_AUTHORS) and not any(a in lname for a in RU_LIT_AUTHORS):
                continue
            if file_filter == "lang" and any(a in lname for a in RU_LIT_AUTHORS) and not any(a in lname for a in RU_LANG_AUTHORS):
                continue
            txt = read_epub_text(ep)
            if len(txt) >= 12000:
                candidates.append((folder, ep, txt))
    # For multi-folder subjects (math = Algebra + Geometry), pick best book from EACH folder!
    selected = []
    for folder in folders:
        f_cands = [c for c in candidates if c[0] == folder]
        if not f_cands:
            continue
        # Prefer 2024/2025/2020/2019 editions and combine Part 1 + Part 2 of same author/publisher!
        f_cands.sort(key=lambda c: (-len(c[2]), c[1].name))
        best = f_cands[0]
        base_stem = re.sub(r"_(1-бөлім|2-бөлім|Part_1|Part_2)$", "", best[1].stem, flags=re.I)
        parts = [c for c in f_cands if c[1].stem.startswith(base_stem)]
        parts.sort(key=lambda c: c[1].name)
        combined_text = "\n\n".join(c[2] for c in parts[:2])
        selected.append((best[1].name, combined_text))
    return selected


def build_subject(cfg: dict):
    sid = cfg["id"]
    out_dir = OUT_ROOT / sid
    out_dir.mkdir(parents=True, exist_ok=True)
    # Remove stale grade JSONs if any
    manifest_grades = []
    total_paras = 0
    total_questions = 0

    for grade in cfg["grades"]:
        lang_paras = {"kk": [], "ru": []}
        lang_sources = {"kk": "", "ru": ""}

        for lang in ("kk", "ru"):
            # 1) Text EPUBs first (highest fidelity!)
            epubs = find_best_text_epubs(cfg["folders"], grade, lang, cfg.get("file_filter"))
            if epubs:
                raw_text = "\n\n".join(t for _, t in epubs)
                src_label = " + ".join(label_from_filename(fn, grade, lang) for fn, _ in epubs)[:110]
                parsed = split_raw_paragraphs(raw_text, False, grade, lang)
                if parsed:
                    lang_sources[lang] = src_label
                    lang_paras[lang] = [
                        build_rich_locale(sid, cfg["visual_mode"], grade, lang, num, title, chap, blines, src_label)
                        for num, title, chap, blines in parsed
                    ]
                    continue

            # 2) Extracted PDF cache fallback
            pdf_entry = cfg.get("pdf_map", {}).get((grade, lang))
            if pdf_entry:
                pfile = PDF_CACHE / pdf_entry[0]
                if pfile.exists() and pfile.stat().st_size > 4000:
                    raw_text = pfile.read_text(encoding="utf-8", errors="ignore")
                    parsed = split_raw_paragraphs(raw_text, False, grade, lang)
                    if parsed:
                        lang_sources[lang] = pdf_entry[1]
                        lang_paras[lang] = [
                            build_rich_locale(sid, cfg["visual_mode"], grade, lang, num, title, chap, blines, pdf_entry[1])
                            for num, title, chap, blines in parsed
                        ]
                        continue

            # 3) Native Windows WinRT OCR cache fallback (for scanned EPUBs!)
            ocr_entry = cfg.get("ocr_map", {}).get((grade, lang))
            if ocr_entry:
                ofile = OCR_CACHE / ocr_entry[0]
                if ofile.exists() and ofile.stat().st_size > 4000:
                    raw_text = ofile.read_text(encoding="utf-8", errors="ignore")
                    # Optional second OCR book (e.g., Math Grade 7 = Algebra + Geometry!)
                    extra_ocr = cfg.get("extra_ocr_map", {}).get((grade, lang))
                    if extra_ocr:
                        efile = OCR_CACHE / extra_ocr[0]
                        if efile.exists() and efile.stat().st_size > 4000:
                            raw_text += "\n\n" + efile.read_text(encoding="utf-8", errors="ignore")
                    parsed = split_raw_paragraphs(raw_text, True, grade, lang)
                    if parsed:
                        lang_sources[lang] = ocr_entry[1]
                        lang_paras[lang] = [
                            build_rich_locale(sid, cfg["visual_mode"], grade, lang, num, title, chap, blines, ocr_entry[1])
                            for num, title, chap, blines in parsed
                        ]
                        continue

        # Pair KK and RU paragraphs cleanly (if only one language exists, do NOT duplicate payload — store shared locale cleanly!)
        kk_list = lang_paras["kk"]
        ru_list = lang_paras["ru"]
        if not kk_list and not ru_list:
            continue

        primary = kk_list if len(kk_list) >= len(ru_list) else ru_list
        grade_pairs = []
        for idx in range(len(primary)):
            kk_item = kk_list[idx] if idx < len(kk_list) else None
            ru_item = ru_list[idx] if idx < len(ru_list) else None
            same_fallback = False
            if kk_item is None and ru_item is not None:
                same_fallback = True
                kk_item = ru_item
            if ru_item is None and kk_item is not None:
                same_fallback = True
                ru_item = kk_item

            pair_id = kk_item["id"]
            kk_item["id"] = pair_id
            ru_item["id"] = pair_id
            grade_pairs.append({
                "id": pair_id,
                "subject": sid,
                "grade": grade,
                "paragraphNum": kk_item["paragraphNum"],
                "chapterTitleKk": kk_item["chapterTitle"],
                "chapterTitleRu": ru_item["chapterTitle"],
                "sameFallback": same_fallback,
                "kk": kk_item,
                "ru": ru_item,
            })

        # Enrich EVERY paragraph in this grade with verified sibling-distractor MCQs!
        enrich_grade_with_quizzes_and_trainers(grade_pairs, "kk")
        if any(not gp["sameFallback"] for gp in grade_pairs):
            enrich_grade_with_quizzes_and_trainers(grade_pairs, "ru")

        # Strip temporary helper arrays & avoid duplicating identical kk/ru blobs on single-language grades
        serialized_pairs = []
        for gp in grade_pairs:
            for l in ("kk", "ru"):
                gp[l].pop("terms", None)
                gp[l].pop("dates", None)
                gp[l].pop("formulas", None)
            out_pair = {
                "id": gp["id"],
                "subject": gp["subject"],
                "grade": gp["grade"],
                "paragraphNum": gp["paragraphNum"],
                "chapterTitleKk": gp["chapterTitleKk"],
                "chapterTitleRu": gp["chapterTitleRu"],
                "kk": gp["kk"],
            }
            if not gp["sameFallback"]:
                out_pair["ru"] = gp["ru"]
            serialized_pairs.append(out_pair)

        # Write grade-<N>.json
        grade_file = out_dir / f"grade-{grade}.json"
        grade_file.write_text(json.dumps(serialized_pairs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

        q_in_grade = sum(len(gp["kk"].get("quiz", [])) for gp in grade_pairs)
        total_paras += len(grade_pairs)
        total_questions += q_in_grade

        manifest_grades.append({
            "grade": grade,
            "paragraphCount": len(grade_pairs),
            "questionCount": q_in_grade,
            "sourceBookKk": lang_sources["kk"] or lang_sources["ru"],
            "sourceBookRu": lang_sources["ru"] or lang_sources["kk"],
            "toc": [
                {
                    "id": gp["id"],
                    "paragraphNum": gp["paragraphNum"],
                    "chapterTitleKk": gp["chapterTitleKk"],
                    "chapterTitleRu": gp["chapterTitleRu"],
                    "titleKk": gp["kk"]["title"],
                    "titleRu": gp["ru"]["title"],
                    "wordCount": max(gp["kk"]["wordCount"], gp["ru"]["wordCount"]),
                    "quizCount": max(len(gp["kk"].get("quiz", [])), len(gp["ru"].get("quiz", []))),
                    "hasMap": any(s.get("visual", {}).get("kind") == "map" for s in gp["kk"].get("sections", [])),
                }
                for gp in grade_pairs
            ],
        })

    manifest = {
        "subject": sid,
        "titleKk": cfg["title_kk"],
        "titleRu": cfg["title_ru"],
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalParagraphs": total_paras,
        "totalQuestions": total_questions,
        "grades": manifest_grades,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    grades_str = ",".join(str(g["grade"]) for g in manifest_grades)
    print(f"BUILT {sid:18s} | grades=[{grades_str:16s}] | paragraphs={total_paras:4d} | quizzes={total_questions:5d}")
    return total_paras, total_questions


def main():
    grand_p = 0
    grand_q = 0
    for cfg in SUBJECT_CONFIGS:
        p, q = build_subject(cfg)
        grand_p += p
        grand_q += q
    print(f"\n=== GRAND TOTAL: {len(SUBJECT_CONFIGS)} subjects | {grand_p} paragraphs | {grand_q} textbook-grounded ҰБТ MCQs ===")


if __name__ == "__main__":
    main()
