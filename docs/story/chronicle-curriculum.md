# CHRONICLE pilot — curriculum and source contract

Baseline: main e9b469ce65874ff4d63a52bfc2c34781368e3e4d.

## Architecture inspected before implementation

StoryCourse → StorySeason → StoryChapter (arc) → StoryMission → StoryScene.
StoryChapterPlayer owns cinematic portal, audio, journal, checkpoints, retries and
completion. StoryStage renders physics simulations; history receives an optional
scene payload and a dedicated presentation component inside the same player.
storyProgressService owns account/course bookmarks and outbox; completeStoryChapter
owns transactional unlocks and idempotent rewards. Extend their course allowlists,
not their trust model. Physics content and protected product modules stay untouched.
questionRepository seeds its canonical bank from questionBank/index.ts, including
section2Medieval.ts. The pilot uses those exact published seed records, with stable
IDs; no network-dependent factual fallback and no invented historical quotations.
LearningEvents already support subject, section, skills, attempts and hintUsed.

## Curriculum map (design before implementation)

| Era / section | Topic / core facts or skills | Season / arc | Mission | Interaction | Content source | Status |
|---|---|---|---|---|---|---|
| Medieval / hist_medieval | turkic_khaganate: 552, Bumin, defeat of Rouran, foundation | Түркі әлемі / Жоғалған байланыс | Жоғалған жыл | Evidence inspection, date placement | qb_hist_med_tk_01 | Published seed; pilot |
| Same | Event → consequence, distinguish person from event | Same | Бумынның ізі | Cause/effect reconstruction | qb_hist_med_tk_01 | Published seed; pilot |
| Same | Istemi, 568 alliance with Byzantium | Same | Елшілік ізі | Ruler/event connection, timeline | qb_hist_med_tk_02 | Published seed; pilot |
| Same | 603 division, Zhetysu and Mongolia centers | Түркі әлемі / Дала картасы | Бөлінген мұрағат | Era comparison, place evidence on schematic | qb_hist_med_tk_03 | Published seed; pilot |
| Same | Suyab in Chu valley; 5 Dulu + 5 Nushibi | Same | Он оқтың сыры | Center restoration, political grouping | qb_hist_med_tk_04, _05 | Published seed; pilot |
| Same | Combine dates, people, place, cause/effect | Same | Хроника тексерісі | Timeline order, anachronism, map transfer | _01–_05 | Published seed; pilot |
| Same | Muqan reign / territory bounds | Future arc | Deferred | Territory expansion | Topic outline names Muqan, but no adequate published fact record selected | Needs content review; not playable |
| Ancient / hist_ancient | stone_age, bronze_age, saka_tribes, wusun_kangly, xiongnu_huns | Ежелгі дала | Deferred | Artifact / timeline | topicStructure + section1Ancient | Curriculum exists; story not built; review required |
| Medieval / hist_medieval | turgesh_karluk, oguz_kimak_karakhan, kipchak_khanate | Түркі әлемі (future arcs) | Deferred | Source/era, polity comparison | topicStructure + section2Medieval | Not built; review required |
| Medieval / hist_medieval | mongol_golden_horde, ak_orda_mogholstan | Ұлы дала және моңғол дәуірі | Deferred | Timeline / centers | Same | Not built; review required |
| Khanate / hist_khanate | khanate_foundation, kasym_haqnazar_khan, esim_zhangir_khan, tauke_zheti_zhargy | Қазақ хандығы | Deferred | Ruler/event | section3Khanate | Not built; review required |
| Modern / hist_modern | abylai_kenesary | XVIII–XIX ғасырлар | Deferred | Comparison / map | section4Modern | Not built; review required |
| Modern / hist_modern | alash_movement, soviet_period_ww2 | XX ғасыр | Deferred | Source context | section4Modern | Not built; review required |
| Modern / hist_modern | zheltoksan_independence | Тәуелсіз Қазақстан | Deferred | Timeline | section4Modern | Not built; review required |

Published is a repository status, not proof of external scholarly review. No
verifiedBy attribution is fabricated. Precise borders, migration paths, campaign
routes, portraits and Muqan details need content review and are excluded. Source
labels in UI identify the project question bank; summaries are not primary-source
quotations. Maps explicitly say schematic, not territorial boundaries.

## Experience contract

The fictional archive companion ЗЕРДЕ is a navigation construct, never a historical
speaker. Learner restores records, never changes history. See fragmented evidence →
inspect → predict → read context → connect → apply → reconstruct. Six missions span
two arcs, with persisted scene checkpoints and a server-confirmed unlock between
arcs. Each interaction has four graduated hints and historical inconsistency
feedback. SVG and text controls share the same answer state; touch/keyboard
alternatives accompany drag ordering. No A/B/C/D quiz loop. Audio uses the existing
optional, initially muted synthesizer; no external music or speculative portraits.

Future content adds seasons/arcs to the existing Story types, not a second runner.
Only this pilot is playable. No deployment or publication is part of this change.
