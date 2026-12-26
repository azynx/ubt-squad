"""Materialize original editorial input; no model, approval or publication call."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
packs = []
for line in (root / 'server/contentFactory/data/history-batch-a-authoring.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('@'):
        slug, refs = line[1:].split('|')
        packs.append({'slug': slug, 'sources': refs.split(','), 'records': []})
    elif line.strip():
        packs[-1]['records'].append(line.split('|'))
assert len(packs) == 33
for p in packs:
    assert sum(r[0]=='L' for r in p['records']) == 2
    assert sum(r[0]=='A' for r in p['records']) == 2
    assert all(sum(r[0]==tag for r in p['records'])==1 for tag in ['V','M','X','R','C'])
(root / 'server/contentFactory/data/history-batch-a-input.json').write_text(json.dumps(packs, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
diagrams = {p['slug']: {'kind': next(r[1] for r in p['records'] if r[0]=='V'), 'panels': [dict(zip(['label','detail'], s.split('~'))) for s in next(r[2:] for r in p['records'] if r[0]=='V')]} for p in packs}
(root / 'src/features/historySources/batchADiagrams.json').write_text(json.dumps(diagrams, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
sources = {
 'stone': ('Қазақстан тас ғасыры дәуірінде', 'https://e-history.kz/kz/history-of-kazakhstan/show/8601'),
 'textbook': ('Қазақстан тарихы: мектеп оқулығы (Ә. Төлеубаев және т.б.)', 'https://e-history.kz/storage/upload/library_kk_files/iblock/f23/f2310f0d5a63c06ed525ec0c86812669.pdf'),
 'bronze': ('Қола дәуіріндегі Қазақстан', 'https://e-history.kz/kz/history-of-kazakhstan/show/8713'),
 'andron': ('Андронов мәдениеті', 'https://e-history.kz/kz/history-of-kazakhstan/show/8712'),
 'botai': ('Ботай мәдениеті: археологиялық контекст', 'https://e-history.kz/kz/history-of-kazakhstan/show/8598'),
 'horse2021': ('The origins and spread of domestic horses from Western Eurasian steppes (2021)', 'https://www.nature.com/articles/s41586-021-04018-9'),
 'horse2024': ('Widespread horse-based mobility arose around 2200 BCE (2024)', 'https://www.nature.com/articles/s41586-024-07597-5'),
 'horseDebate': ('Rethinking the evidence for early horse domestication at Botai (2021)', 'https://www.nature.com/articles/s41598-021-86832-9'),
 'begazy': ('Беғазы-Дәндібай мәдениеті', 'https://e-history.kz/kz/history-of-kazakhstan/show/8705'),
 'begazyResearch': ('Беғазы қорымы', 'https://e-history.kz/kz/map/view/196'),
 'sarmatian': ('Сарматтар: жазба және археологиялық деректер', 'https://e-history.kz/media/scorm/189/115/text/text.htm'),
 'saka': ('Сақ дәуірінің археологиялық ескерткіштері', 'https://e-history.kz/media/scorm/187/116/text/text.htm'),
 'wusun': ('Үйсін мемлекеті', 'https://e-history.kz/kz/history-of-kazakhstan/show/8643'),
 'kangly': ('Қаңлы мемлекеті', 'https://e-history.kz/kz/history-of-kazakhstan/show/8640'),
 'huns': ('Ғұн мемлекеті', 'https://e-history.kz/kz/history-of-kazakhstan/show/8639'),
 'shilikti': ('Шілікті қорымы — Археология институты', 'https://archaeology.kz/heritages/306-shilikti-qorymy'),
 'berel': ('Берел қорымы', 'https://e-history.kz/kz/map/view/327'),
 'tasmola': ('Ұлытау: ерте темір дәуірі ескерткіштері — Археология институты', 'https://archaeology.kz/expeditions/1426-ulytau-onirinin-erte-temir-dauiri-eskertkishteri-boiynsha-zhana-derekter'),
 'unesco': ('Таңбалы петроглифтері — UNESCO', 'https://whc.unesco.org/en/list/1145/'),
 'anthropology': ('Reconciling material cultures in archaeology with genetic data (2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6115390/'),
 'dnaEthics': ('Ethics of DNA research on human remains (2021)', 'https://www.nature.com/articles/s41586-021-04008-x'),
}
assert all(s in sources for p in packs for s in p['sources'])
catalog={s:{'title':t,'url':u,'retrievedAt':'2026-10-10','mediaReuse':'reference_only'} for s,(t,u) in sources.items()}
(root / 'src/features/historySources/batchASources.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2)+'\n',encoding='utf-8')
print('Prepared 33 authored packs and 33 original diagrams; no publication')
