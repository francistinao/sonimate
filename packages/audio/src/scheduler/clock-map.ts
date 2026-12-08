import { isLiveContext } from '../engine/live-context.ts';

export function toAudioTime(
  context: BaseAudioContext,
  performanceMs: number,
  latencyOffsetMs: number,
): number {
  const offsetSeconds = latencyOffsetMs / 1000;
  let outputLatency = 0;
  if (isLiveContext(context)) {
    const stamp = context.getOutputTimestamp();
    if (stamp.contextTime !== undefined && stamp.performanceTime) {
      const mapped = stamp.contextTime + (performanceMs - stamp.performanceTime) / 1000;
      return Math.max(context.currentTime, mapped - offsetSeconds);
    }
    outputLatency = context.outputLatency || 0;
  }
  const ahead = (performanceMs - performance.now()) / 1000;
  return Math.max(context.currentTime, context.currentTime + ahead - outputLatency - offsetSeconds);
}
