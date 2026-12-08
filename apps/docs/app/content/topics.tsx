import {
  AudioLines,
  Bell,
  BookOpen,
  Bot,
  ChartSpline,
  CircleCheck,
  Code,
  Combine,
  Download,
  Focus,
  GalleryHorizontal,
  Gauge,
  Grab,
  Hand,
  Hash,
  Layers,
  List,
  LoaderCircle,
  type LucideIcon,
  Monitor,
  MousePointer2,
  MousePointerClick,
  MoveLeft,
  PanelBottom,
  Plug,
  RefreshCw,
  ScrollText,
  Sparkles,
  Tags,
  ToggleRight,
  Wand,
  Waves,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';
import {
  CustomEffectsPage,
  GesturesPage,
  IntentsAndMotionPage,
  MotionWithSoundPage,
  ScrollLinkedPage,
  SequencesPage,
} from './custom-animations.tsx';
import {
  AttributesPage,
  FrameworkPage,
  HtmlPage,
  InstallationPage,
  IntroductionPage,
  McpPage,
  QuickStartPage,
  SkillPage,
} from './guides.tsx';
import type { DocSlug } from './slugs.ts';

export interface Topic {
  slug: DocSlug;
  title: string;
  description: string;
  icon: LucideIcon;
  tint: string;
  demoId?: string;
  Body?: ComponentType;
}

export interface TopicGroup {
  title: string;
  topics: readonly Topic[];
}

const gray = '#8e8e93';

export const topicGroups: readonly TopicGroup[] = [
  {
    title: 'Get started',
    topics: [
      {
        slug: 'introduction',
        title: 'Introduction',
        description: 'What Sonimate is, and what it does for your interface.',
        icon: BookOpen,
        tint: gray,
        Body: IntroductionPage,
      },
      {
        slug: 'installation',
        title: 'Installation',
        description: 'Add Sonimate to a React, Vue, Svelte, Solid or plain HTML project.',
        icon: Download,
        tint: gray,
        Body: InstallationPage,
      },
      {
        slug: 'quick-start',
        title: 'Quick start',
        description: 'Your first pressed button, toggle and sheet in five minutes.',
        icon: Zap,
        tint: gray,
        Body: QuickStartPage,
      },
    ],
  },
  {
    title: 'Frameworks',
    topics: [
      {
        slug: 'react',
        title: 'React',
        description: 'useIntent returns a ref. Put it on any element.',
        icon: Code,
        tint: '#5ac8fa',
        Body: () => <FrameworkPage framework="react" />,
      },
      {
        slug: 'vue',
        title: 'Vue',
        description: 'The v-sonimate directive, useIntent and transition hooks.',
        icon: Code,
        tint: '#34c759',
        Body: () => <FrameworkPage framework="vue" />,
      },
      {
        slug: 'svelte',
        title: 'Svelte',
        description:
          'intent() returns an attachment for {@attach}, plus enter and exit transitions.',
        icon: Code,
        tint: '#ff3e00',
        Body: () => <FrameworkPage framework="svelte" />,
      },
      {
        slug: 'solid',
        title: 'Solid',
        description: 'intent() returns a ref, plus a Presence component for exits.',
        icon: Code,
        tint: '#446b9e',
        Body: () => <FrameworkPage framework="solid" />,
      },
      {
        slug: 'html',
        title: 'HTML & Blade',
        description: 'No build step: data attributes and one script tag.',
        icon: Code,
        tint: '#ff9500',
        Body: HtmlPage,
      },
    ],
  },
  {
    title: 'Intents',
    topics: [
      {
        slug: 'press',
        title: 'Press',
        description:
          'Makes any button feel pressed: it dips quickly on pointer down, springs back with your transition on release and clicks softly.',
        icon: MousePointerClick,
        tint: '#0a84ff',
        demoId: 'press',
      },
      {
        slug: 'toggle',
        title: 'Toggle',
        description:
          'Slides a switch thumb with a spring and plays an on or off click. It follows aria-checked, so it works with any state library.',
        icon: ToggleRight,
        tint: '#34c759',
        demoId: 'toggle',
      },
      {
        slug: 'open',
        title: 'Open & close',
        description:
          'Scales and fades dialogs, sheets and popovers in and out. It follows the dialog open attribute, the popover toggle event and hidden.',
        icon: PanelBottom,
        tint: '#af52de',
        demoId: 'open',
      },
      {
        slug: 'notify',
        title: 'Notify',
        description: 'Brings a toast in with a soft chime and takes it away quietly.',
        icon: Bell,
        tint: '#ff3b30',
        demoId: 'notify',
      },
      {
        slug: 'success-error',
        title: 'Success & error',
        description:
          'A bouncy pop for things that worked, a short shake for things that did not. Error plays by itself when aria-invalid turns true.',
        icon: CircleCheck,
        tint: '#30d158',
        demoId: 'success-error',
      },
      {
        slug: 'swipe',
        title: 'Swipe',
        description: 'Swipe a row to reveal an action, or past the threshold to send it flying.',
        icon: MoveLeft,
        tint: '#007aff',
        demoId: 'swipe',
      },
      {
        slug: 'drag',
        title: 'Drag',
        description:
          'Drag with momentum, snap points and rubber-band edges, with friction you can hear.',
        icon: Hand,
        tint: '#ff9500',
        demoId: 'drag',
      },
      {
        slug: 'pull',
        title: 'Pull to refresh',
        description:
          'Pull a scroll container down past the threshold, hear the click, and it holds open until your refresh finishes.',
        icon: RefreshCw,
        tint: '#5856d6',
        demoId: 'pull',
      },
      {
        slug: 'enter',
        title: 'List entrance',
        description: 'Reveals list items in order when the list scrolls into view.',
        icon: List,
        tint: '#64d2ff',
        demoId: 'enter',
      },
      {
        slug: 'hover',
        title: 'Hover',
        description:
          'Lifts a card or button under a mouse or pen, and with tilt leans it toward the pointer. Touch is ignored, and it stacks with press.',
        icon: MousePointer2,
        tint: '#0a84ff',
        demoId: 'hover',
      },
      {
        slug: 'focus',
        title: 'Focus',
        description:
          'Springs --sonimate-focus from 0 to 1 when an element gets keyboard focus, so the ring you draw with it pops in.',
        icon: Focus,
        tint: '#5e5ce6',
        demoId: 'focus',
      },
      {
        slug: 'progress',
        title: 'Progress',
        description:
          'Follows aria-valuenow or a progress element, glides the fill and chimes when it reaches the end.',
        icon: Gauge,
        tint: '#34c759',
        demoId: 'progress',
      },
      {
        slug: 'count',
        title: 'Count',
        description:
          'Rolls a number to its new value with soft ticks that rise in pitch. Change data-value to count.',
        icon: Hash,
        tint: '#ff9500',
        demoId: 'count',
      },
      {
        slug: 'loading',
        title: 'Loading & typing',
        description:
          'Pulses an element while aria-busy is true, and bounces typing dots while they are visible. Both are silent.',
        icon: LoaderCircle,
        tint: gray,
        demoId: 'loading',
      },
      {
        slug: 'scroll',
        title: 'Scroll & snap',
        description:
          'Parallax, fade and reading-progress presets that follow the scroll, and a detent each time a carousel snaps to a new item.',
        icon: GalleryHorizontal,
        tint: '#64d2ff',
        demoId: 'scroll',
      },
    ],
  },
  {
    title: 'Custom animations',
    topics: [
      {
        slug: 'motion-with-sound',
        title: 'Motion with sound',
        description:
          'Animate anything with animate(), and bind sounds to its start, settle, progress, crossings and overshoots.',
        icon: Waves,
        tint: '#ff2d55',
        demoId: 'motion-with-sound',
        Body: MotionWithSoundPage,
      },
      {
        slug: 'custom-effects',
        title: 'Your own effects',
        description:
          'Write an effect record with values, a transition and sounds, and run it with runEffect.',
        icon: Wand,
        tint: '#af52de',
        demoId: 'custom-effects',
        Body: CustomEffectsPage,
      },
      {
        slug: 'sequences',
        title: 'Sequences & stagger',
        description:
          'Play several animations on one timeline with sequence, and spread them out with stagger.',
        icon: Layers,
        tint: '#34c759',
        demoId: 'sequences',
        Body: SequencesPage,
      },
      {
        slug: 'scroll-linked',
        title: 'Scroll-linked',
        description: 'Drive your own keyframes from a scroll position with scroll().',
        icon: ScrollText,
        tint: '#64d2ff',
        demoId: 'scroll-linked',
        Body: ScrollLinkedPage,
      },
      {
        slug: 'gestures',
        title: 'Gestures',
        description:
          'Drag with sonimate/gesture and add your own reactions: a friction sound that follows speed and a drop on release.',
        icon: Grab,
        tint: '#bf5af2',
        demoId: 'gestures',
        Body: GesturesPage,
      },
      {
        slug: 'intents-and-motion',
        title: 'Intents + your motion',
        description:
          'Tune intents through options, keep only their sound with motion: false, and play any cue on its own.',
        icon: Combine,
        tint: '#ff9f0a',
        demoId: 'intents-and-motion',
        Body: IntentsAndMotionPage,
      },
      {
        slug: 'effects',
        title: 'Effects',
        description:
          '32 ready-made entrances, exits and attention effects. Each one carries a sound that matches its movement.',
        icon: Sparkles,
        tint: '#ff2d55',
        demoId: 'effects',
      },
      {
        slug: 'easings',
        title: 'Easings',
        description:
          'Thirty named curves for tweens, from gentle sines to back, elastic and bounce.',
        icon: ChartSpline,
        tint: '#30b0c7',
        demoId: 'easings',
      },
      {
        slug: 'page-transitions',
        title: 'Page transitions',
        description:
          'Animate route changes with the View Transitions API, with a sound for each style.',
        icon: Monitor,
        tint: gray,
        demoId: 'page-transitions',
      },
    ],
  },
  {
    title: 'Sound',
    topics: [
      {
        slug: 'sounds',
        title: 'Sounds & cues',
        description:
          'Every sound is generated in code from a few decaying tones. Play any cue on its own, panned to an element or swept across the screen.',
        icon: AudioLines,
        tint: '#ff9500',
        demoId: 'sounds',
      },
    ],
  },
  {
    title: 'Reference',
    topics: [
      {
        slug: 'attributes',
        title: 'Data attributes',
        description: 'Every data-sonimate attribute that sonimate/auto reads.',
        icon: Tags,
        tint: gray,
        Body: AttributesPage,
      },
    ],
  },
  {
    title: 'AI agents',
    topics: [
      {
        slug: 'mcp',
        title: 'MCP server',
        description:
          'Give Claude Code, Cursor and other agents the intents, options and examples through one command.',
        icon: Plug,
        tint: '#5e5ce6',
        Body: McpPage,
      },
      {
        slug: 'skill',
        title: 'Agent skill',
        description: 'Teach Claude Code when and how to use Sonimate with one installable skill.',
        icon: Bot,
        tint: '#5e5ce6',
        Body: SkillPage,
      },
    ],
  },
];

export const topics: readonly Topic[] = topicGroups.flatMap((group) => group.topics);

export function topicGroupOf(slug: DocSlug): string {
  return (
    topicGroups.find((group) => group.topics.some((topic) => topic.slug === slug))?.title ?? ''
  );
}

export function topicBySlug(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}
