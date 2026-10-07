import { questions as numeric } from './math/numeric_expressions';
import { questions as equations } from './math/word_problems_equations';
import { questions as percentages } from './math/percentages_diagrams';
import { questions as statistics } from './math/mean_range_median_mode';
import { questions as uncertainty } from './math/statistics_probability';
import { questions as dependencies } from './math/dependencies';
import { questions as sequences } from './math/sequences_tables';
import { questions as geometry } from './math/geometry_logic';
import { questions as area } from './math/perimeter_area';
import { questions as surface } from './math/surface_area';
import { questions as finance } from './math/financial_literacy';
import { questions as sets } from './math/venn_sets';
import { questions as graphs } from './math/coordinate_graph_reasoning';
import { questions as volume } from './math/volume_capacity';
import { questions as stone } from './history/stone_age';
import { questions as bronze } from './history/bronze_age';
import { questions as saka } from './history/saka_tribes';
import { questions as wusun } from './history/wusun_kangly';
import { questions as huns } from './history/xiongnu_huns';
import { questions as turkic } from './history/turkic_khaganate';
import { questions as turgesh } from './history/turgesh_karluk';
import { questions as oguz } from './history/oguz_kimak_karakhan';
import { questions as kipchak } from './history/kipchak_khanate';
import { questions as mongol } from './history/mongol_golden_horde';
import { questions as successors } from './history/ak_orda_mogholstan';
import { questions as foundation } from './history/khanate_foundation';
import { questions as kasym } from './history/kasym_haqnazar_khan';
import { questions as esim } from './history/esim_zhangir_khan';
import { questions as tauke } from './history/tauke_zheti_zhargy';
import { questions as abylai } from './history/abylai_kenesary';
import { questions as alash } from './history/alash_movement';
import { questions as soviet } from './history/soviet_period_ww2';
import { questions as transition } from './history/zheltoksan_independence';
import { questions as botai } from './history/eneolithic_botai';
import { questions as sarmatians } from './history/sarmatians';
import { questions as tribes } from './history/naiman_kereit_jalayir';
import { questions as ethnogenesis } from './history/kazakh_ethnogenesis';
import { questions as jungar } from './history/jungar_wars';
import { questions as reforms } from './history/russian_colonial_reforms';
import { questions as regional } from './history/regional_uprisings';
import { questions as uprising } from './history/uprising_1916';
import { questions as famine } from './history/famine_repressions_1920s_1930s';
import { questions as postwar } from './history/postwar_kazakhstan';
import { questions as culture } from './history/culture_education_science';
import { questions as independent } from './history/independent_kazakhstan';

export const EXPANDED_MATH_QUESTIONS = [
  ...numeric, ...equations, ...percentages, ...statistics, ...uncertainty,
  ...dependencies, ...sequences, ...geometry, ...area, ...surface, ...finance, ...sets, ...graphs, ...volume,
];
export const EXPANDED_HISTORY_QUESTIONS = [
  ...stone, ...bronze, ...saka, ...wusun, ...huns, ...turkic, ...turgesh, ...oguz,
  ...kipchak, ...mongol, ...successors, ...foundation, ...kasym, ...esim, ...tauke,
  ...abylai, ...alash, ...soviet, ...transition, ...botai, ...sarmatians, ...tribes,
  ...ethnogenesis, ...jungar, ...reforms, ...regional, ...uprising, ...famine,
  ...postwar, ...culture, ...independent,
];
