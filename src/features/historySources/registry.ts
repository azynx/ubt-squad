import type { HistoryAsset, HistoryManifest } from "./types";
import { manifestAssets } from "./policy";
import manifest0 from "./historyAssets/abylai_kenesary.json";
import manifest1 from "./historyAssets/ak_orda_mogholstan.json";
import manifest2 from "./historyAssets/alash_movement.json";
import manifest3 from "./historyAssets/bronze_age.json";
import manifest4 from "./historyAssets/culture_education_science.json";
import manifest5 from "./historyAssets/eneolithic_botai.json";
import manifest6 from "./historyAssets/esim_zhangir_khan.json";
import manifest7 from "./historyAssets/famine_repressions_1920s_1930s.json";
import manifest8 from "./historyAssets/history_2026_topic_01.json";
import manifest9 from "./historyAssets/history_2026_topic_02.json";
import manifest10 from "./historyAssets/history_2026_topic_03.json";
import manifest11 from "./historyAssets/history_2026_topic_04.json";
import manifest12 from "./historyAssets/history_2026_topic_05.json";
import manifest13 from "./historyAssets/history_2026_topic_06.json";
import manifest14 from "./historyAssets/history_2026_topic_07.json";
import manifest15 from "./historyAssets/history_2026_topic_08.json";
import manifest16 from "./historyAssets/history_2026_topic_09.json";
import manifest17 from "./historyAssets/history_2026_topic_10.json";
import manifest18 from "./historyAssets/history_2026_topic_11.json";
import manifest19 from "./historyAssets/history_2026_topic_12.json";
import manifest20 from "./historyAssets/history_2026_topic_13.json";
import manifest21 from "./historyAssets/history_2026_topic_14.json";
import manifest22 from "./historyAssets/history_2026_topic_15.json";
import manifest23 from "./historyAssets/history_2026_topic_16.json";
import manifest24 from "./historyAssets/history_2026_topic_17.json";
import manifest25 from "./historyAssets/history_2026_topic_18.json";
import manifest26 from "./historyAssets/history_2026_topic_19.json";
import manifest27 from "./historyAssets/history_2026_topic_20.json";
import manifest28 from "./historyAssets/history_2026_topic_21.json";
import manifest29 from "./historyAssets/history_2026_topic_22.json";
import manifest30 from "./historyAssets/history_2026_topic_23.json";
import manifest31 from "./historyAssets/history_2026_topic_24.json";
import manifest32 from "./historyAssets/history_2026_topic_25.json";
import manifest33 from "./historyAssets/history_2026_topic_26.json";
import manifest34 from "./historyAssets/history_2026_topic_27.json";
import manifest35 from "./historyAssets/history_2026_topic_28.json";
import manifest36 from "./historyAssets/history_2026_topic_29.json";
import manifest37 from "./historyAssets/history_2026_topic_30.json";
import manifest38 from "./historyAssets/history_2026_topic_31.json";
import manifest39 from "./historyAssets/history_2026_topic_32.json";
import manifest40 from "./historyAssets/history_2026_topic_33.json";
import manifest41 from "./historyAssets/history_2026_topic_34.json";
import manifest42 from "./historyAssets/history_2026_topic_35.json";
import manifest43 from "./historyAssets/history_2026_topic_36.json";
import manifest44 from "./historyAssets/history_2026_topic_37.json";
import manifest45 from "./historyAssets/history_2026_topic_38.json";
import manifest46 from "./historyAssets/history_2026_topic_39.json";
import manifest47 from "./historyAssets/history_2026_topic_40.json";
import manifest48 from "./historyAssets/history_2026_topic_41.json";
import manifest49 from "./historyAssets/history_2026_topic_42.json";
import manifest50 from "./historyAssets/history_2026_topic_43.json";
import manifest51 from "./historyAssets/history_2026_topic_44.json";
import manifest52 from "./historyAssets/history_2026_topic_45.json";
import manifest53 from "./historyAssets/history_2026_topic_46.json";
import manifest54 from "./historyAssets/history_2026_topic_47.json";
import manifest55 from "./historyAssets/history_2026_topic_48.json";
import manifest56 from "./historyAssets/history_2026_topic_49.json";
import manifest57 from "./historyAssets/history_2026_topic_50.json";
import manifest58 from "./historyAssets/history_2026_topic_51.json";
import manifest59 from "./historyAssets/history_2026_topic_52.json";
import manifest60 from "./historyAssets/history_2026_topic_53.json";
import manifest61 from "./historyAssets/history_2026_topic_54.json";
import manifest62 from "./historyAssets/history_2026_topic_55.json";
import manifest63 from "./historyAssets/history_overview.json";
import manifest64 from "./historyAssets/independent_kazakhstan.json";
import manifest65 from "./historyAssets/jungar_wars.json";
import manifest66 from "./historyAssets/kasym_haqnazar_khan.json";
import manifest67 from "./historyAssets/kazakh_ethnogenesis.json";
import manifest68 from "./historyAssets/khanate_foundation.json";
import manifest69 from "./historyAssets/kipchak_khanate.json";
import manifest70 from "./historyAssets/mongol_golden_horde.json";
import manifest71 from "./historyAssets/naiman_kereit_jalayir.json";
import manifest72 from "./historyAssets/oguz_kimak_karakhan.json";
import manifest73 from "./historyAssets/postwar_kazakhstan.json";
import manifest74 from "./historyAssets/regional_uprisings.json";
import manifest75 from "./historyAssets/russian_colonial_reforms.json";
import manifest76 from "./historyAssets/saka_tribes.json";
import manifest77 from "./historyAssets/sarmatians.json";
import manifest78 from "./historyAssets/soviet_period_ww2.json";
import manifest79 from "./historyAssets/stone_age.json";
import manifest80 from "./historyAssets/tauke_zheti_zhargy.json";
import manifest81 from "./historyAssets/turgesh_karluk.json";
import manifest82 from "./historyAssets/turkic_khaganate.json";
import manifest83 from "./historyAssets/uprising_1916.json";
import manifest84 from "./historyAssets/world_history_2026_topic_01.json";
import manifest85 from "./historyAssets/world_history_2026_topic_02.json";
import manifest86 from "./historyAssets/world_history_2026_topic_03.json";
import manifest87 from "./historyAssets/world_history_2026_topic_04.json";
import manifest88 from "./historyAssets/world_history_2026_topic_05.json";
import manifest89 from "./historyAssets/world_history_2026_topic_06.json";
import manifest90 from "./historyAssets/world_history_2026_topic_07.json";
import manifest91 from "./historyAssets/world_history_2026_topic_08.json";
import manifest92 from "./historyAssets/world_history_2026_topic_09.json";
import manifest93 from "./historyAssets/world_history_2026_topic_10.json";
import manifest94 from "./historyAssets/world_history_2026_topic_11.json";
import manifest95 from "./historyAssets/world_history_2026_topic_12.json";
import manifest96 from "./historyAssets/world_history_2026_topic_13.json";
import manifest97 from "./historyAssets/world_history_2026_topic_14.json";
import manifest98 from "./historyAssets/world_history_2026_topic_15.json";
import manifest99 from "./historyAssets/world_history_2026_topic_16.json";
import manifest100 from "./historyAssets/world_history_2026_topic_17.json";
import manifest101 from "./historyAssets/world_history_2026_topic_18.json";
import manifest102 from "./historyAssets/world_history_2026_topic_19.json";
import manifest103 from "./historyAssets/world_history_2026_topic_20.json";
import manifest104 from "./historyAssets/world_history_2026_topic_21.json";
import manifest105 from "./historyAssets/world_history_2026_topic_22.json";
import manifest106 from "./historyAssets/world_history_2026_topic_23.json";
import manifest107 from "./historyAssets/world_history_2026_topic_24.json";
import manifest108 from "./historyAssets/world_history_2026_topic_25.json";
import manifest109 from "./historyAssets/world_history_2026_topic_26.json";
import manifest110 from "./historyAssets/world_history_2026_topic_27.json";
import manifest111 from "./historyAssets/world_history_2026_topic_28.json";
import manifest112 from "./historyAssets/world_history_2026_topic_29.json";
import manifest113 from "./historyAssets/world_history_2026_topic_30.json";
import manifest114 from "./historyAssets/world_history_2026_topic_31.json";
import manifest115 from "./historyAssets/world_history_2026_topic_32.json";
import manifest116 from "./historyAssets/world_history_2026_topic_33.json";
import manifest117 from "./historyAssets/world_history_2026_topic_34.json";
import manifest118 from "./historyAssets/world_history_2026_topic_35.json";
import manifest119 from "./historyAssets/world_history_2026_topic_36.json";
import manifest120 from "./historyAssets/world_history_2026_topic_37.json";
import manifest121 from "./historyAssets/world_history_2026_topic_38.json";
import manifest122 from "./historyAssets/world_history_2026_topic_39.json";
import manifest123 from "./historyAssets/world_history_2026_topic_40.json";
import manifest124 from "./historyAssets/world_history_2026_topic_41.json";
import manifest125 from "./historyAssets/wusun_kangly.json";
import manifest126 from "./historyAssets/xiongnu_huns.json";
import manifest127 from "./historyAssets/zheltoksan_independence.json";
export const historyManifests = [
  manifest0,
  manifest1,
  manifest2,
  manifest3,
  manifest4,
  manifest5,
  manifest6,
  manifest7,
  manifest8,
  manifest9,
  manifest10,
  manifest11,
  manifest12,
  manifest13,
  manifest14,
  manifest15,
  manifest16,
  manifest17,
  manifest18,
  manifest19,
  manifest20,
  manifest21,
  manifest22,
  manifest23,
  manifest24,
  manifest25,
  manifest26,
  manifest27,
  manifest28,
  manifest29,
  manifest30,
  manifest31,
  manifest32,
  manifest33,
  manifest34,
  manifest35,
  manifest36,
  manifest37,
  manifest38,
  manifest39,
  manifest40,
  manifest41,
  manifest42,
  manifest43,
  manifest44,
  manifest45,
  manifest46,
  manifest47,
  manifest48,
  manifest49,
  manifest50,
  manifest51,
  manifest52,
  manifest53,
  manifest54,
  manifest55,
  manifest56,
  manifest57,
  manifest58,
  manifest59,
  manifest60,
  manifest61,
  manifest62,
  manifest63,
  manifest64,
  manifest65,
  manifest66,
  manifest67,
  manifest68,
  manifest69,
  manifest70,
  manifest71,
  manifest72,
  manifest73,
  manifest74,
  manifest75,
  manifest76,
  manifest77,
  manifest78,
  manifest79,
  manifest80,
  manifest81,
  manifest82,
  manifest83,
  manifest84,
  manifest85,
  manifest86,
  manifest87,
  manifest88,
  manifest89,
  manifest90,
  manifest91,
  manifest92,
  manifest93,
  manifest94,
  manifest95,
  manifest96,
  manifest97,
  manifest98,
  manifest99,
  manifest100,
  manifest101,
  manifest102,
  manifest103,
  manifest104,
  manifest105,
  manifest106,
  manifest107,
  manifest108,
  manifest109,
  manifest110,
  manifest111,
  manifest112,
  manifest113,
  manifest114,
  manifest115,
  manifest116,
  manifest117,
  manifest118,
  manifest119,
  manifest120,
  manifest121,
  manifest122,
  manifest123,
  manifest124,
  manifest125,
  manifest126,
  manifest127,
] as unknown as HistoryManifest[];
export const historyManifest = (topicId: string): HistoryManifest | undefined =>
  historyManifests.find((m) => m.topicId === topicId);
export const historyAsset = (id: string): HistoryAsset | undefined =>
  historyManifests.flatMap(manifestAssets).find((a) => a.id === id);
export function assetCitations(asset: HistoryAsset) {
  return (
    historyManifest(asset.topicId)?.citations.filter((c) =>
      asset.citations.includes(c.id),
    ) ?? []
  );
}
