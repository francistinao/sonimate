import { createContext, type ReactNode, use, useEffect, useState } from 'react';
import { configureAudio, type Transition } from 'sonimate';
import type { IntentOptions } from 'sonimate/intents';
import {
  audioOptionsOf,
  defaultConfig,
  intentOptionsOf,
  type PlaygroundConfig,
  transitionOf,
} from './playground-config.ts';

type Update = <K extends keyof PlaygroundConfig>(
  section: K,
  patch: Partial<PlaygroundConfig[K]>,
) => void;

interface ConfigState {
  config: PlaygroundConfig;
  update: Update;
  reset(): void;
}

const ConfigContext = createContext<ConfigState | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState(defaultConfig);

  useEffect(() => {
    configureAudio(audioOptionsOf(config.audio));
  }, [config.audio]);

  const update: Update = (section, patch) =>
    setConfig((current) => ({ ...current, [section]: { ...current[section], ...patch } }));

  return (
    <ConfigContext value={{ config, update, reset: () => setConfig(defaultConfig) }}>
      {children}
    </ConfigContext>
  );
}

export interface Playground extends ConfigState {
  intentOptions: IntentOptions;
  transition: Transition | undefined;
}

export function usePlayground(): Playground {
  const state = use(ConfigContext);
  if (!state) throw new Error('usePlayground needs a ConfigProvider');
  return {
    ...state,
    intentOptions: intentOptionsOf(state.config),
    transition: transitionOf(state.config.motion),
  };
}
