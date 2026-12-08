import { cubicBezier, type Easing } from './easings.ts';

export const easeInSine: Easing = cubicBezier(0.12, 0, 0.39, 0);
export const easeOutSine: Easing = cubicBezier(0.61, 1, 0.88, 1);
export const easeInOutSine: Easing = cubicBezier(0.37, 0, 0.63, 1);
export const easeInQuad: Easing = cubicBezier(0.11, 0, 0.5, 0);
export const easeOutQuad: Easing = cubicBezier(0.5, 1, 0.89, 1);
export const easeInOutQuad: Easing = cubicBezier(0.45, 0, 0.55, 1);
export const easeInCubic: Easing = cubicBezier(0.32, 0, 0.67, 0);
export const easeOutCubic: Easing = cubicBezier(0.33, 1, 0.68, 1);
export const easeInOutCubic: Easing = cubicBezier(0.65, 0, 0.35, 1);
export const easeInQuart: Easing = cubicBezier(0.5, 0, 0.75, 0);
export const easeOutQuart: Easing = cubicBezier(0.25, 1, 0.5, 1);
export const easeInOutQuart: Easing = cubicBezier(0.76, 0, 0.24, 1);
export const easeInQuint: Easing = cubicBezier(0.64, 0, 0.78, 0);
export const easeOutQuint: Easing = cubicBezier(0.22, 1, 0.36, 1);
export const easeInOutQuint: Easing = cubicBezier(0.83, 0, 0.17, 1);
export const easeInExpo: Easing = cubicBezier(0.7, 0, 0.84, 0);
export const easeOutExpo: Easing = cubicBezier(0.16, 1, 0.3, 1);
export const easeInOutExpo: Easing = cubicBezier(0.87, 0, 0.13, 1);
export const easeInCirc: Easing = cubicBezier(0.55, 0, 1, 0.45);
export const easeOutCirc: Easing = cubicBezier(0, 0.55, 0.45, 1);
export const easeInOutCirc: Easing = cubicBezier(0.85, 0, 0.15, 1);
export const easeInBack: Easing = cubicBezier(0.36, 0, 0.66, -0.56);
export const easeOutBack: Easing = cubicBezier(0.34, 1.56, 0.64, 1);
export const easeInOutBack: Easing = cubicBezier(0.68, -0.6, 0.32, 1.6);

const elasticPeriod = (2 * Math.PI) / 3;
const elasticInOutPeriod = (2 * Math.PI) / 4.5;

export const easeInElastic: Easing = (x) =>
  x <= 0 ? 0 : x >= 1 ? 1 : -(2 ** (10 * x - 10)) * Math.sin((x * 10 - 10.75) * elasticPeriod);

export const easeOutElastic: Easing = (x) =>
  x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * elasticPeriod) + 1;

export const easeInOutElastic: Easing = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const wave = Math.sin((20 * x - 11.125) * elasticInOutPeriod);
  return x < 0.5 ? -(2 ** (20 * x - 10) * wave) / 2 : (2 ** (-20 * x + 10) * wave) / 2 + 1;
};

const bounceScale = 7.5625;
const bounceSpan = 2.75;

export const easeOutBounce: Easing = (x) => {
  if (x < 1 / bounceSpan) return bounceScale * x * x;
  if (x < 2 / bounceSpan) {
    const t = x - 1.5 / bounceSpan;
    return bounceScale * t * t + 0.75;
  }
  if (x < 2.5 / bounceSpan) {
    const t = x - 2.25 / bounceSpan;
    return bounceScale * t * t + 0.9375;
  }
  const t = x - 2.625 / bounceSpan;
  return bounceScale * t * t + 0.984375;
};

export const easeInBounce: Easing = (x) => 1 - easeOutBounce(1 - x);

export const easeInOutBounce: Easing = (x) =>
  x < 0.5 ? (1 - easeOutBounce(1 - 2 * x)) / 2 : (1 + easeOutBounce(2 * x - 1)) / 2;
