export function isLiveContext(context: BaseAudioContext): context is AudioContext {
  return typeof AudioContext !== 'undefined' && context instanceof AudioContext;
}
