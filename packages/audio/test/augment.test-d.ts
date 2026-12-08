import type { AnimationOptions } from '@sonimate/core';
import { expectTypeOf } from 'vitest';
import type {} from '../src/augment.ts';

type Sound = NonNullable<AnimationOptions['sound']>;

expectTypeOf<{ settle: 'tap' }>().toExtend<Sound>();
expectTypeOf<{ settle: 'nope' }>().not.toExtend<Sound>();
expectTypeOf<false>().toExtend<Sound>();
