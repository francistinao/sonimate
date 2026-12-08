export type {} from './augment.ts';
export { attachSound } from './bindings/attach-sound.ts';
export type { CueRef, SoundOption } from './bindings/sound-option.ts';
export {
  configureAudio,
  cueCategory,
  followLive,
  onSound,
  play,
  playCue,
  unlockOnFirstGesture,
} from './default-engine.ts';
export type {
  AudioEngine,
  AudioOptions,
  FollowOptions,
  LiveFollow,
  PlayOptions,
  Travel,
  Voice,
} from './engine/create-audio.ts';
export { createAudio } from './engine/create-audio.ts';
export type { SoundEvent, SoundListener } from './engine/sound-event.ts';
export { crisp } from './palette/crisp.ts';
export { cueNames } from './palette/cue-names.ts';
export { soft } from './palette/soft.ts';
export type {
  Category,
  CueName,
  FollowSound,
  Palette,
  PaletteCue,
} from './palette/types.ts';
export { toAudioTime } from './scheduler/clock-map.ts';
export type { Crossing } from './scheduler/predict.ts';
export { atProgress, crossings } from './scheduler/predict.ts';
export type { ScheduledCue } from './scheduler/schedule-cues.ts';
export { scheduleCues } from './scheduler/schedule-cues.ts';
export type { Cue, CueEvent, CueRenderOptions, Strike, Sweep } from './sources/cue.ts';
export { compressPitch, isSweep, renderCue } from './sources/cue.ts';
export type { Material, MaterialName, Mode } from './sources/materials.ts';
export { materials } from './sources/materials.ts';
export { normalize } from './sources/normalize.ts';
export { seededRandom } from './sources/random.ts';
export type { StrikeOptions } from './sources/render-strike.ts';
export { renderStrike } from './sources/render-strike.ts';
export { renderSweep, type SweepRenderOptions } from './sources/render-sweep.ts';
export { seedOf } from './sources/seed.ts';
export { depthFromScale } from './spatial/depth.ts';
export { panFromRect } from './spatial/stereo.ts';
