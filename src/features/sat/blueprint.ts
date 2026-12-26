// The public Digital SAT specification, as checked on 2026-11-22 against:
//  satsuite.collegeboard.org/sat/whats-on-the-test/structure
//  satsuite.collegeboard.org/sat/dates-deadlines
//  satsuite.collegeboard.org/media/pdf/digital-sat-test-spec-overview.pdf
// Only the structure is reused. Every question in this feature is original.
import type { Difficulty, DomainId, MathSkill, RwSkill, Section, SkillId } from './types';

export interface DomainSpec {
  id: DomainId;
  section: Section;
  name: string;
  /** Share of the section on the real test. */
  share: number;
  /** Questions from this domain in one full practice module. */
  perModule: number;
  skills: SkillId[];
}

export const DOMAINS: DomainSpec[] = [
  { id: 'craft', section: 'rw', name: 'Craft and Structure', share: 0.28, perModule: 8, skills: ['words', 'structure', 'crosstext'] },
  { id: 'ideas', section: 'rw', name: 'Information and Ideas', share: 0.26, perModule: 7, skills: ['central', 'evidence', 'quant', 'inference'] },
  { id: 'conventions', section: 'rw', name: 'Standard English Conventions', share: 0.26, perModule: 7, skills: ['boundaries', 'form'] },
  { id: 'expression', section: 'rw', name: 'Expression of Ideas', share: 0.2, perModule: 5, skills: ['transitions', 'synthesis'] },
  { id: 'algebra', section: 'math', name: 'Algebra', share: 0.35, perModule: 8, skills: ['linear1', 'linear2', 'linfn', 'systems', 'inequalities'] },
  { id: 'advanced', section: 'math', name: 'Advanced Math', share: 0.35, perModule: 8, skills: ['equivalent', 'nonlinear', 'nlsystems', 'nlfn'] },
  { id: 'data', section: 'math', name: 'Problem-Solving and Data Analysis', share: 0.15, perModule: 3, skills: ['ratios', 'percent', 'onevar', 'twovar', 'probability', 'inferstats', 'claims'] },
  { id: 'geometry', section: 'math', name: 'Geometry and Trigonometry', share: 0.15, perModule: 3, skills: ['area', 'angles', 'trig', 'circles'] },
];

// Skill names stay in English in every interface language: they are the names students see on the score report.
export const RW_SKILLS: Record<RwSkill, string> = {
  words: 'Words in Context',
  structure: 'Text Structure and Purpose',
  crosstext: 'Cross-Text Connections',
  central: 'Central Ideas and Details',
  evidence: 'Command of Evidence: Textual',
  quant: 'Command of Evidence: Quantitative',
  inference: 'Inferences',
  boundaries: 'Boundaries',
  form: 'Form, Structure, and Sense',
  transitions: 'Transitions',
  synthesis: 'Rhetorical Synthesis',
};

export const MATH_SKILLS: Record<MathSkill, string> = {
  linear1: 'Linear equations in one variable',
  linear2: 'Linear equations in two variables',
  linfn: 'Linear functions',
  systems: 'Systems of two linear equations',
  inequalities: 'Linear inequalities',
  equivalent: 'Equivalent expressions',
  nonlinear: 'Nonlinear equations in one variable',
  nlsystems: 'Systems with a nonlinear equation',
  nlfn: 'Nonlinear functions',
  ratios: 'Ratios, rates, and units',
  percent: 'Percentages',
  onevar: 'One-variable data',
  twovar: 'Two-variable data',
  probability: 'Probability',
  inferstats: 'Margin of error',
  claims: 'Evaluating statistical claims',
  area: 'Area and volume',
  angles: 'Lines, angles, and triangles',
  trig: 'Right triangles and trigonometry',
  circles: 'Circles',
};

export const SKILL_NAME: Record<SkillId, string> = { ...RW_SKILLS, ...MATH_SKILLS };
export const ALL_SKILLS = Object.keys(SKILL_NAME) as SkillId[];

const DOMAIN_OF = new Map<SkillId, DomainSpec>(DOMAINS.flatMap((domain) => domain.skills.map((skill) => [skill, domain] as const)));
export const domainOf = (skill: SkillId): DomainSpec => DOMAIN_OF.get(skill)!;
export const domainsOf = (section: Section) => DOMAINS.filter((domain) => domain.section === section);
export const skillsOf = (section: Section) => domainsOf(section).flatMap((domain) => domain.skills);

export const SECTION_NAME: Record<Section, string> = { rw: 'Reading and Writing', math: 'Math' };

export interface ModuleSpec {
  questions: number;
  seconds: number;
}

/** Two modules per section; the second is chosen by the result of the first. */
export const TEST: Record<'full' | 'mini', { modules: Record<Section, ModuleSpec>; breakSeconds: number }> = {
  full: { modules: { rw: { questions: 27, seconds: 32 * 60 }, math: { questions: 22, seconds: 35 * 60 } }, breakSeconds: 10 * 60 },
  mini: { modules: { rw: { questions: 14, seconds: 17 * 60 }, math: { questions: 11, seconds: 18 * 60 } }, breakSeconds: 3 * 60 },
};

/** Share of Math questions answered by typing a value. */
export const SPR_SHARE = 0.25;

/** The difficulty mix of each module. */
export const MIX: Record<'first' | 'higher' | 'lower', Record<Difficulty, number>> = {
  first: { 1: 0.3, 2: 0.4, 3: 0.3 },
  higher: { 1: 0.07, 2: 0.36, 3: 0.57 },
  lower: { 1: 0.52, 2: 0.37, 3: 0.11 },
};

/** Share correct in module 1 that opens the harder module 2. The real cut score is not public. */
export const ROUTE_CUT = 0.63;

export const BENCHMARK: Record<Section, number> = { rw: 480, math: 530 };

export interface TestDate {
  date: string;
  register?: string;
  late?: string;
  /** College Board lists the date as anticipated. */
  tentative?: boolean;
}

export const TEST_DATES: TestDate[] = [
  { date: '2026-12-05', register: '2026-11-20', late: '2026-11-24' },
  { date: '2027-03-06', register: '2027-02-19', late: '2027-02-23' },
  { date: '2027-05-01', register: '2027-04-16', late: '2027-04-20' },
  { date: '2027-06-05', register: '2027-05-21', late: '2027-05-25' },
  { date: '2027-08-28', tentative: true },
  { date: '2027-09-18', tentative: true },
  { date: '2027-10-09', tentative: true },
  { date: '2027-11-06', tentative: true },
  { date: '2027-12-04', tentative: true },
];

export const OFFICIAL = {
  register: 'https://satsuite.collegeboard.org/sat/registration',
  dates: 'https://satsuite.collegeboard.org/sat/dates-deadlines',
  bluebook: 'https://bluebook.collegeboard.org/',
  practice: 'https://satsuite.collegeboard.org/practice/practice-tests',
};

export const DISCLAIMER =
  'SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, UBT SQUAD. All questions here are original practice material.';
