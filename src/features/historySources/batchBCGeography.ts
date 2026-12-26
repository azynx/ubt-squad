/** Modern geographic locators. Regional centres are rounded, never historical borders.
 * Historical associations: the skill-specific pinned textbook pages in batchBCSources.
 * UNESCO site positions: https://whc.unesco.org/en/list/1442/maps/ .
 */
export interface HistoryPlace { label: string; lon: number; lat: number; precision: "region" | "site" }
const region=(label:string,lon:number,lat:number):HistoryPlace=>({label,lon,lat,precision:"region"});
const places:Record<string,HistoryPlace>={
 altai:region("Алтай",88,49),jetisu:region("Жетісу",78,44),chu:region("Шу аңғары",74,43),talas:region("Талас аңғары",72,43),
 irtysh:region("Ертіс алабы",82,50),volga:region("Төменгі Еділ",47,47),ural:region("Жайық алабы",52,49),syr:region("Сырдария алабы",67,43),aral:region("Арал маңы",60,45),
 kashgar:region("Қашғар өңірі",76,39),mongolia:region("Моңғолияның батысы",96,48),khilok:region("Хилок алабы",109,51),selenga:region("Селенга алабы",106,50),
 desht:region("Дешті Қыпшақ",68,49),bukhara:region("Бұхара өңірі",64,40),tashkent:region("Ташкент өңірі",69,41),samarkand:region("Самарқанд өңірі",67,40),
 sygnak:region("Сығанақ маңы",66,44),yangikent:region("Янгикент маңы",62,46),turkistan:region("Түркістан өңірі",68,43),moscow:region("Мәскеу өңірі",38,56),
 suyab:{label:"Суяб / Ақбешім",lon:75.2033,lat:42.8019,precision:"site"},
 balasagun:{label:"Баласағұн / Бурана",lon:75.2503,lat:42.7467,precision:"site"},
 kayalyk:{label:"Қойлық / Қаялық",lon:80.2606,lat:45.6656,precision:"site"},
 talgar:{label:"Талғар",lon:77.2222,lat:43.2778,precision:"site"},
 otrar:region("Отрар маңы",68.30,42.85),
};
/** Each selection encodes this skill's geographic question, not interchangeable decoration. */
const selections:Record<string,string[]>={
 first_turkic_khaganate:["altai","jetisu"],western_turkic_formation:["jetisu","chu","suyab"],turgesh_khaganate:["jetisu","suyab","talas"],karluk_khaganate:["jetisu","suyab","balasagun"],atlah_battle:["talas","suyab"],
 oguz_state:["syr","aral","yangikent"],kimak_khaganate:["irtysh","altai"],karakhan_formation:["balasagun","kashgar","jetisu"],
 naiman_polity:["mongolia","altai"],kereit_polity:["mongolia","selenga"],jalayir_polity:["khilok","selenga","mongolia"],kipchak_khanate:["irtysh","desht","volga","sygnak"],desht_qipchaq_geography:["irtysh","desht","volga"],
 mongol_conquests:["mongolia","otrar","syr"],otrar_defence:["otrar","syr"],mongol_empire_formation:["mongolia","desht","jetisu"],golden_horde_formation:["volga","desht"],ak_orda:["desht","sygnak","syr"],moghulistan:["jetisu","chu","kashgar"],
 timur_campaigns:["samarkand","syr","jetisu"],nogai_horde:["volga","ural"],abulkhair_khanate:["desht","sygnak","jetisu"],medieval_traveller_accounts:["kayalyk","jetisu","mongolia"],late_medieval_trade:["sygnak","otrar","syr"],medieval_market_trade:["otrar","talgar","kayalyk"],silk_road_significance:["suyab","balasagun","talgar","kayalyk"],islam_spread:["kashgar","balasagun","jetisu"],
 kazakh_ethnogenesis:["desht","jetisu","syr"],khanate_foundation:["desht","chu","jetisu"],early_khanate_territory_population:["chu","jetisu","syr"],early_khanate_foreign_policy:["jetisu","desht","syr"],kasym_khan_policy:["jetisu","syr","ural"],kasym_khan_territorial_strengthening:["jetisu","syr","ural"],
 haqnazar_diplomacy:["volga","ural","bukhara","jetisu"],tauekel_foreign_policy:["moscow","tashkent","bukhara"],esim_foreign_policy:["jetisu","tashkent","syr"],zhangir_defence_policy:["jetisu","samarkand"],orbulak_battle:["jetisu","samarkand"],traditional_economic_connections:["syr","jetisu","desht"],pastoral_economy:["desht","jetisu","syr"],traditional_agriculture:["syr","turkistan","tashkent"],
};
export const batchBCGeography=Object.fromEntries(Object.entries(selections).map(([id,keys])=>[id,keys.map(key=>places[key])]));
