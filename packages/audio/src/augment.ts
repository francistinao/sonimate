import type { SoundOption } from './bindings/sound-option.ts';

declare module '@sonimate/core' {
  interface AnimationOptions {
    sound?: SoundOption | false;
  }
}
