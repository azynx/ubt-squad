import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createContext, runInContext } from 'node:vm';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { MECHANICS_PLAYABLE_CHAPTERS } from '../src/data/story/physicsProjectZero/mechanicsMissions';
import { evaluateStoryProof, storyMetric } from '../src/utils/storyPhysics';
import { isTrainPredictionCorrect, trainTelemetry } from '../src/utils/goldenTrainPhysics';

test('CH02 enters Runaway Train; legacy constant-speed telemetry remains physically correct', () => {
  const golden = SEASON_1_MECHANICS.chapters.flatMap(ch => ch.scenes).filter(scene => scene.goldenTrain);
  assert.equal(golden.length, 0);
  const ch02 = SEASON_1_MECHANICS.chapters.find(ch => ch.id === 'ch_02_velocity')!;
  assert.equal(ch02.scenes[0].id, 'rt_route');
  assert.equal(ch02.scenes[0].runawayTrain, 'route', 'fresh entry/replay must select the new train chapter');
  for (const t of [0, 1, 2, 3, 6, 8, 9]) {
    const telemetry = trainTelemetry(t);
    assert.equal(telemetry.position, 20 * t);
    assert.equal(telemetry.remaining, 180 - 20 * t);
    assert.equal(telemetry.speed, 20); assert.equal(telemetry.arrival, 9);
  }
  assert.equal(isTrainPredictionCorrect(60), true); assert.equal(isTrainPredictionCorrect(100), false);
  assert.equal(trainTelemetry(8).remaining, 20);
});

test('41 missions retain core mechanics and valid transitions; only CH00–07 are playable', () => {
  const chapters = SEASON_1_MECHANICS.chapters;
  assert.equal(chapters.length, 10);
  assert.equal(chapters.filter(ch => ch.isPlayable).length, 8);
  assert.equal(chapters.reduce((sum, ch) => sum + (ch.missions?.length || 0), 0), 41);
  const skills = new Set(chapters.flatMap(ch => ch.missions?.flatMap(m => m.skillIds) || []));
  // The new chase concentrates on acceleration. Preserve the earlier free-fall
  // mission in the legacy catalog without claiming it is taught by this sequence.
  const legacyCh03 = MECHANICS_PLAYABLE_CHAPTERS.find(ch => ch.id === 'ch_03_acceleration')!;
  for (const skill of ['free_fall', 'horizontal_projectile']) assert.ok(legacyCh03.missions?.some(m => m.skillIds.includes(skill)));
  const legacyCh04 = MECHANICS_PLAYABLE_CHAPTERS.find(ch => ch.id === 'ch_04_newton')!;
  for (const skill of ['centripetal_force','gravitation']) assert.ok(legacyCh04.missions?.some(m => m.skillIds.includes(skill)));
  // CH05 concentrates on statics. Retain displaced curriculum in the legacy
  // catalog, without claiming spring/friction/fluid lessons in Falling Bridge.
  const legacyCh05 = MECHANICS_PLAYABLE_CHAPTERS.find(ch => ch.id === 'ch_05_forces')!;
  for (const skill of ['weightlessness','hooke','static_friction','pascal','archimedes']) assert.ok(legacyCh05.missions?.some(m => m.skillIds.includes(skill)));
  const legacyCh06 = MECHANICS_PLAYABLE_CHAPTERS.find(ch => ch.id === 'ch_06_energy')!;
  for (const skill of ['flow_continuity','bernoulli']) assert.ok(legacyCh06.missions?.some(m => m.skillIds.includes(skill)));
  for (const skill of ['material_point', 'reference_frame', 'trajectory', 'path', 'displacement', 'scalar_vector', 'average_speed', 'speed', 'arrival_time', 'motion_prediction', 'acceleration_calculation', 'accelerated_displacement', 'newton_first', 'newton_second', 'newton_third', 'normal', 'tension', 'torque', 'center_of_mass', 'mechanical_work', 'power', 'potential_energy', 'kinetic_energy', 'energy_conservation', 'efficiency', 'momentum_conservation', 'force_impulse', 'elastic_collision', 'recoil']) assert.ok(skills.has(skill), skill);
  for (const chapter of chapters.filter(ch => ch.isPlayable)) {
    const ids = chapter.scenes.map(s => s.id);
    assert.equal(new Set(ids).size, ids.length);
    if (chapter.chapterNumber > 0 && !['ch_03_acceleration','ch_04_newton'].includes(chapter.id)) assert.equal(chapter.missions?.filter(m => m.checkpoint).length, 3);
    if (['ch_03_acceleration','ch_04_newton'].includes(chapter.id)) assert.ok((chapter.missions?.filter(m => m.checkpoint).length || 0) >= 3);
    assert.equal(chapter.scenes.at(-1)?.type, 'chapter_result');
    for (const scene of chapter.scenes) {
      if (scene.nextSceneId) assert.ok(ids.includes(scene.nextSceneId), scene.id);
      for (const choice of scene.choices || []) if (choice.nextSceneId) assert.ok(ids.includes(choice.nextSceneId));
      if (scene.proof) {
        assert.ok(scene.explanation && scene.failureText && scene.successText, scene.id);
        if (scene.proof.kind === 'calibrate') {
          const sim = scene.simulation!;
          const reachable = sim.controls.some(c => {
            for (let n = c.min; n <= c.max + c.step / 2; n += c.step) if (evaluateStoryProof(scene.proof!, { ...sim.values, [c.key]: n }, '', [])) return true;
            return false;
          });
          assert.ok(reachable, scene.id + ' target must be reachable');
        }
        if (scene.proof.kind === 'numeric') assert.ok(Number.isFinite(storyMetric(scene.proof.metric, scene.simulation!.values)), scene.id);
      }
    }
  }
  assert.equal(chapters[8].scenes.length, 0); assert.equal(chapters[9].scenes.length, 0);
  assert.ok(chapters[7].scenes.some(s => s.id === 'ch_08_teaser'));
});

test('physical models distinguish path/vector, weighted average, forces, energy, momentum and collision', () => {
  assert.equal(storyMetric('path', { s: 80, s2: -30 }), 110);
  assert.equal(storyMetric('displacement', { s: 80, s2: -30 }), 50);
  assert.equal(storyMetric('relativeSpeed', { v: 8, v2: 3, frame: 2 }), 5);
  assert.equal(storyMetric('averageSpeed', { s: 120, s2: 60, t: 6, t2: 3 }), 20);
  assert.equal(storyMetric('acceleratedPath', { v0: 10, a: 2, t: 5 }), 75);
  assert.equal(storyMetric('projectileRange', { h: 20, v: 10 }), 20);
  assert.equal(storyMetric('forceAcceleration', { f: 20, opposing: 5, m: 5 }), 3);
  assert.equal(storyMetric('support', { m: 5, a: -10 }), 0);
  assert.equal(storyMetric('torque', { f: 40, length: 1.5, opposing: 20, length2: 3 }), 0);
  assert.equal(storyMetric('buoyancy', { rho: 1000, volume: .01 }), 100);
  assert.equal(storyMetric('energy', { m: 5, h: 6, v: Math.sqrt(80) }), 500);
  assert.equal(storyMetric('collisionSpeed', { m: 2, m2: 4, v: 6, v2: 0 }), 2);
  assert.equal(storyMetric('impulseForce', { m: 5, v: 0, v0: 6, t: 3 }), -10);
  assert.equal(storyMetric('flowSpeed', { area: .04, area2: .02, v: 2 }), 4);
  assert.equal(storyMetric('pressureDrop', { area: .04, area2: .02, v: 2, rho: 1000 }), 6000);
  const proof = { kind: 'numeric', prompt: '', unit: '', metric: 'forceAcceleration' } as const;
  assert.equal(evaluateStoryProof(proof, { m: 2, f: 5 }, '2,5', []), true);
  for (const bad of ['', 'NaN', 'Infinity', 'abc', '3']) assert.equal(evaluateStoryProof(proof, { m: 2, f: 5 }, bad, []), false);
});

test('actual progress service saves bookmarks without touching completion/XP; retains denied writes and isolates accounts', async () => {
  const result = await build({ entryPoints: ['src/services/storyProgressService.ts'], bundle: true, write: false, format: 'cjs', platform: 'node', plugins: [{ name: 'story-test-transport', setup(builder) {
    builder.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: 'sdk', namespace: 'story-test' }));
    builder.onResolve({ filter: /^\.\.\/lib\/firebase$/ }, () => ({ path: 'firebase', namespace: 'story-test' }));
    builder.onResolve({ filter: /learningEventService$/ }, () => ({ path: 'events', namespace: 'story-test' }));
    builder.onResolve({ filter: /apiFetch$/ }, () => ({ path: 'api', namespace: 'story-test' }));
    builder.onLoad({ filter: /.*/, namespace: 'story-test' }, args => ({ contents: args.path === 'firebase' ? 'export const db={}; export const auth=globalThis.auth; export const isFirestoreQuotaExceeded=()=>!!globalThis.quota; export const isQuotaExceededError=e=>e.code==="resource-exhausted"; export const setFirestoreQuotaExceeded=v=>{globalThis.quota=v;};' : args.path === 'events' ? 'export const recordQuestionAttempt=async data=>{globalThis.event=data;};' : args.path === 'api' ? 'export const apiFetch=async()=>{globalThis.auth.currentUser={uid:"other"};return {ok:true,json:async()=>({progress:{userId:"first"},xpAwarded:30})};};' : `
      export const doc=(_db,c,id)=>c+'/'+id;
      export const getDoc=async key=>{if(globalThis.failRead)throw Error('unavailable');return {exists:()=>!!globalThis.records[key],data:()=>JSON.parse(JSON.stringify(globalThis.records[key]))};};
      export const setDoc=async(key,value)=>{globalThis.records[key]=JSON.parse(JSON.stringify(value));};
      export const updateDoc=async(key,fields)=>{if(globalThis.failWrite)throw Error('permission-denied'); if(!globalThis.records[key])throw Object.assign(Error('not-found'),{code:'not-found'}); globalThis.fields=fields; for(const [path,value] of Object.entries(fields)){const keys=path.split('.');let record=globalThis.records[key];for(const part of keys.slice(0,-1))record=record[part]??=( {} );record[keys.at(-1)]=value;}};
    ` }));
  } }] });
  const storage = new Map<string, string>();
  // Keep background retries deterministic; sync is exercised via explicit flushes.
  const sandbox: any = createContext({ module: { exports: {} }, console, Date, setTimeout: () => 1, clearTimeout: () => {}, records: {}, auth: { currentUser: { uid: 'first' }, authStateReady: async () => {} }, localStorage: { getItem: (key: string) => storage.get(key) || null, setItem: (key: string, value: string) => storage.set(key, value) } });
  runInContext(result.outputFiles[0].text, sandbox);
  const service = sandbox.module.exports;
  await service.loadStoryProgress();
  sandbox.records['storyProgress/first_physics_project_zero'] = service.createDefaultStoryProgress('first', 'physics_project_zero');
  await service.saveSceneProgress('physics_project_zero', 'ch_00_prologue', 'sc_00_3', { choiceMemory: { trustedKai: 'check' }, sceneStates: { sc_00_1: { resolved: true, attempts: 2, mistakes: 1 } } });
  await service.flushStoryBookmarks('physics_project_zero');
  assert.equal(Object.keys(sandbox.fields).some(key => /totalXpEarned|completedChapterIds|status|score/.test(key)), false);
  assert.equal(sandbox.records['storyProgress/first_physics_project_zero'].chapterStates.ch_00_prologue.sceneStates.sc_00_1.mistakes, 1);
  sandbox.failWrite = true;
  await service.saveSceneProgress('physics_project_zero', 'ch_00_prologue', 'sc_00_4', {}, true);
  await service.flushStoryBookmarks('physics_project_zero');
  assert.equal(sandbox.records['storyProgress/first_physics_project_zero'].chapterStates.ch_00_prologue.lastSceneId, 'sc_00_3');
  const pending = await service.loadStoryProgress();
  assert.equal(pending.chapterStates.ch_00_prologue.lastSceneId, 'sc_00_4', 'pending bookmark survives remote reload');
  assert.equal(pending.totalXpEarned, 0);
  sandbox.failRead = true;
  const offline = await service.loadStoryProgress();
  assert.equal(offline.totalXpEarned, 0, 'existing Physics offline fallback preserves XP');
  assert.equal(offline.chapterStates.ch_01_motion.status, 'locked');
  sandbox.failRead = false;
  sandbox.failWrite = false;
  sandbox.quota = true;
  await service.saveSceneProgress('physics_project_zero', 'ch_00_prologue', 'ep00_drag', { sceneStates: { ep00_drag: { values: { x: 45, y: 29 } } } }, true);
  await service.flushStoryBookmarks('physics_project_zero');
  assert.equal(JSON.parse(storage.get('squad_story_outbox_first_physics_project_zero')!).bookmarks.ch_00_prologue.sceneId, 'ep00_drag');
  sandbox.quota = false;
  await service.saveSceneProgress('physics_project_zero', 'ch_00_prologue', 'sc_00_4');
  await service.flushStoryBookmarks('physics_project_zero');
  service.markStoryCompletionPending('physics_project_zero', 'ch_00_prologue');
  assert.equal(service.hasPendingStoryCompletion('physics_project_zero', 'ch_00_prologue'), true);
  await assert.rejects(service.completeChapter({ courseId: 'physics_project_zero', chapterId: 'ch_00_prologue' }), /account changed/);
  assert.equal(storage.has('squad_story_progress_other_physics_project_zero'), false);
  const other = await service.loadStoryProgress();
  assert.equal(other.totalXpEarned, 0);
  assert.equal(other.chapterStates.ch_00_prologue.choiceMemory, undefined);
});

test('CH02 completion requires server acknowledgement, persists after reload and awards 60 XP once after quota recovery', async () => {
  const result = await build({ entryPoints: ['src/services/storyProgressService.ts'], bundle: true, write: false, format: 'cjs', platform: 'node', plugins: [{ name: 'story-test-transport', setup(builder) {
    builder.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: 'sdk', namespace: 'story-test' }));
    builder.onResolve({ filter: /^\.\.\/lib\/firebase$/ }, () => ({ path: 'firebase', namespace: 'story-test' }));
    builder.onResolve({ filter: /learningEventService$/ }, () => ({ path: 'events', namespace: 'story-test' }));
    builder.onResolve({ filter: /apiFetch$/ }, () => ({ path: 'api', namespace: 'story-test' }));
    builder.onLoad({ filter: /.*/, namespace: 'story-test' }, args => ({ contents: args.path === 'firebase' ? 'export const db={}; export const auth=globalThis.auth; export const isFirestoreQuotaExceeded=()=>!!globalThis.quota; export const isQuotaExceededError=e=>e.code==="resource-exhausted"; export const setFirestoreQuotaExceeded=v=>{globalThis.quota=v;};' : args.path === 'events' ? 'export const recordQuestionAttempt=async data=>{globalThis.event=data;};' : args.path === 'api' ? `export const apiFetch=async(_url,options)=>{
      const body=JSON.parse(options.body); globalThis.submitted=body;
      if(globalThis.failApi)return {ok:false,status:429,json:async()=>({error:'Quota limit exceeded',code:'resource-exhausted'})};
      const key='storyProgress/first_physics_project_zero';
      const old=globalThis.records[key];
      const replay=old.completedChapterIds.includes(body.chapterId);
      const progress={...old,completedChapterIds:[...new Set([...old.completedChapterIds,body.chapterId])],
        chapterStates:{...old.chapterStates,[body.chapterId]:{...old.chapterStates[body.chapterId],...body.bookmark?.patch,status:'completed',lastSceneId:body.bookmark?.sceneId},ch_03_acceleration:{status:'available'}},
        totalXpEarned:old.totalXpEarned+(replay?0:60)};
      globalThis.records[key]=progress;
      return {ok:true,json:async()=>({progress,xpAwarded:replay?0:60})};
    }` : `
      export const doc=(_db,c,id)=>c+'/'+id;
      export const getDoc=async key=>{if(globalThis.failRead)throw Object.assign(new Error('Quota limit exceeded'), { code: 'resource-exhausted' });return {exists:()=>!!globalThis.records[key],data:()=>JSON.parse(JSON.stringify(globalThis.records[key]))};};
      export const setDoc=async(key,value)=>{if(globalThis.failWrite)throw Object.assign(new Error('Quota limit exceeded'), { code: 'resource-exhausted' });globalThis.records[key]=JSON.parse(JSON.stringify(value));};
      export const updateDoc=async(key,fields)=>{if(globalThis.failWrite)throw Object.assign(new Error('Quota limit exceeded'), { code: 'resource-exhausted' }); globalThis.fields=fields; for(const [path,value] of Object.entries(fields)){const keys=path.split('.');let record=globalThis.records[key];for(const part of keys.slice(0,-1))record=record[part]??=( {} );record[keys.at(-1)]=value;}};
    ` }));
  } }] });
  const storage = new Map<string, string>();
  // Keep background retries deterministic; sync is exercised via explicit flushes.
  const sandbox: any = createContext({ module: { exports: {} }, console, Date, setTimeout: () => 1, clearTimeout: () => {}, records: {}, auth: { currentUser: { uid: 'first' }, authStateReady: async () => {} }, localStorage: { getItem: (key: string) => storage.get(key) || null, setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) } });
  runInContext(result.outputFiles[0].text, sandbox);
  const service = sandbox.module.exports;

  const initial = service.createDefaultStoryProgress('first');
  initial.completedChapterIds = ['ch_00_prologue', 'ch_01_motion'];
  initial.totalXpEarned = 80;
  initial.chapterStates.ch_02_velocity.status = 'available';
  sandbox.records['storyProgress/first_physics_project_zero'] = initial;
  await service.loadStoryProgress();
  const chapter = SEASON_1_MECHANICS.chapters.find(ch => ch.id === 'ch_02_velocity')!;
  const resultId = chapter.scenes.at(-1)!.id;
  await service.saveSceneProgress('physics_project_zero', chapter.id, resultId, { sceneStates: { rt_route: { resolved: true } } });
  const params = { courseId: 'physics_project_zero', seasonId: 'season_01_mechanics', chapterId: chapter.id, nextChapterId: 'ch_03_acceleration', score: 100, xpEarned: chapter.xpReward };

  sandbox.failApi = true;
  await assert.rejects(service.completeChapter(params), /Quota limit exceeded/);
  assert.equal(service.hasPendingStoryCompletion(params.courseId, chapter.id), true);
  const pending = await service.loadStoryProgress();
  assert.equal(pending.completedChapterIds.includes(chapter.id), false);
  assert.equal(pending.totalXpEarned, 80, 'failed server response cannot grant XP');
  assert.equal(pending.chapterStates.ch_03_acceleration.status, 'locked');
  assert.equal(pending.chapterStates[chapter.id].lastSceneId, resultId, 'retry retains bookmark');

  sandbox.failApi = false;
  const completed = await service.completeChapter(params);
  assert.equal(sandbox.submitted.bookmark.sceneId, resultId, 'unsynced evidence accompanies completion');
  assert.equal(completed.xpAwarded, 60);
  assert.ok(completed.completedChapterIds.includes(chapter.id));
  assert.equal(completed.chapterStates.ch_03_acceleration.status, 'available');
  assert.equal(service.hasPendingStoryCompletion(params.courseId, chapter.id), false);
  const reloaded = await service.loadStoryProgress();
  assert.ok(reloaded.completedChapterIds.includes(chapter.id));
  assert.equal(reloaded.chapterStates.ch_03_acceleration.status, 'available');
  assert.equal(reloaded.totalXpEarned, 140);
  const replay = await service.completeChapter(params);
  assert.equal(replay.xpAwarded, 0);
  assert.equal(replay.totalXpEarned, 140);
});
