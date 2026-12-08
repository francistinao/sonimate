export interface SpringParams {
  duration: number;
  bounce: number;
}

export const springPresets: {
  readonly smooth: SpringParams;
  readonly snappy: SpringParams;
  readonly bouncy: SpringParams;
} = {
  smooth: { duration: 0.5, bounce: 0 },
  snappy: { duration: 0.5, bounce: 0.15 },
  bouncy: { duration: 0.5, bounce: 0.3 },
};
