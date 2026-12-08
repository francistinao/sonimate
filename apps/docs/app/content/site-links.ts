export interface FooterColumn {
  title: string;
  links: readonly { label: string; to: string }[];
}

export const footerColumns: readonly FooterColumn[] = [
  {
    title: 'Get started',
    links: [
      { label: 'Introduction', to: '/docs/introduction' },
      { label: 'Installation', to: '/docs/installation' },
      { label: 'Quick start', to: '/docs/quick-start' },
      { label: 'HTML & Blade', to: '/docs/html' },
    ],
  },
  {
    title: 'Intents',
    links: [
      { label: 'Press', to: '/docs/press' },
      { label: 'Toggle', to: '/docs/toggle' },
      { label: 'Open & close', to: '/docs/open' },
      { label: 'Drag', to: '/docs/drag' },
      { label: 'List entrance', to: '/docs/enter' },
    ],
  },
  {
    title: 'Custom animations',
    links: [
      { label: 'Motion with sound', to: '/docs/motion-with-sound' },
      { label: 'Your own effects', to: '/docs/custom-effects' },
      { label: 'Sequences & stagger', to: '/docs/sequences' },
      { label: 'Scroll-linked', to: '/docs/scroll-linked' },
      { label: 'Gestures', to: '/docs/gestures' },
      { label: 'Intents + your motion', to: '/docs/intents-and-motion' },
      { label: 'Effects', to: '/docs/effects' },
      { label: 'Easings', to: '/docs/easings' },
      { label: 'Page transitions', to: '/docs/page-transitions' },
    ],
  },
  {
    title: 'Reference',
    links: [
      { label: 'Sounds & cues', to: '/docs/sounds' },
      { label: 'Data attributes', to: '/docs/attributes' },
      { label: 'GitHub', to: 'https://github.com/francistinao/sonimate' },
    ],
  },
  {
    title: 'AI agents',
    links: [
      { label: 'MCP server', to: '/docs/mcp' },
      { label: 'Agent skill', to: '/docs/skill' },
    ],
  },
];
