import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createServer } from './server.ts';

let client: Client;

beforeEach(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(clientSide);
});

afterEach(async () => {
  await client.close();
});

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content as { type: string; text: string }[];
  return { text: first?.text ?? '', isError: result.isError === true };
};

describe('sonimate mcp server', () => {
  it('lists every tool', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'get_intent',
      'get_setup',
      'list_cues',
      'list_easings',
      'list_effects',
      'list_intents',
      'search_docs',
    ]);
  });

  it('lists intents with their summaries', async () => {
    const { text } = await call('list_intents');
    expect(text).toContain('press');
    expect(text).toContain('page-transitions');
    expect(text).toContain('Slides a switch thumb');
  });

  it('returns an intent with options and the example for one framework', async () => {
    const { text } = await call('get_intent', { name: 'press', framework: 'vue' });
    expect(text).toContain('scale');
    expect(text).toContain('v-sonimate="\'press\'"');
    expect(text).not.toContain('useIntent<HTMLButtonElement>');
  });

  it('returns every example when no framework is given', async () => {
    const { text } = await call('get_intent', { name: 'press' });
    expect(text).toContain('useIntent<HTMLButtonElement>');
    expect(text).toContain('data-sonimate-scale');
  });

  it('escapes union pipes inside the options table', async () => {
    const { text } = await call('get_intent', { name: 'swipe' });
    expect(text).toContain("`'x' \\| 'y'`");
  });

  it('reports an unknown intent as an error with the valid names', async () => {
    const result = await call('get_intent', { name: 'wiggle' });
    expect(result.isError).toBe(true);
    expect(result.text).toContain('press');
  });

  it('finds topics by keyword', async () => {
    const { text } = await call('search_docs', { query: 'refresh' });
    expect(text).toContain('pull');
    expect(text).not.toContain('toggle');
  });

  it('finds data attributes by keyword', async () => {
    const { text } = await call('search_docs', { query: 'reveal' });
    expect(text).toContain('data-sonimate-reveal');
  });

  it('says so when nothing matches', async () => {
    const { text } = await call('search_docs', { query: 'zzzz' });
    expect(text).toContain('No matches');
  });

  it('lists effects filtered by kind', async () => {
    const exits = await call('list_effects', { kind: 'exit' });
    expect(exits.text).toContain('fallAway');
    expect(exits.text).not.toContain('popIn');
    const all = await call('list_effects');
    expect(all.text).toContain('popIn');
  });

  it('lists cues with their categories', async () => {
    const { text } = await call('list_cues');
    expect(text).toMatch(/press\s+feedback/);
    expect(text).toContain('swoosh');
  });

  it('lists easings including the named curves', async () => {
    const { text } = await call('list_easings');
    expect(text).toContain('easeInOut');
    expect(text).toContain('easeOutBack');
  });

  it('returns setup for a framework', async () => {
    const { text } = await call('get_setup', { framework: 'vue' });
    expect(text).toContain('pnpm add sonimate @sonimate/vue');
    expect(text).toContain("app.directive('sonimate', vSonimate)");
  });

  it('sets up Svelte with an attachment', async () => {
    const { text } = await call('get_setup', { framework: 'svelte' });
    expect(text).toContain('pnpm add sonimate @sonimate/svelte');
    expect(text).toContain('{@attach intent(');
  });

  it('sets up Solid with a ref', async () => {
    const { text } = await call('get_setup', { framework: 'solid' });
    expect(text).toContain('pnpm add sonimate @sonimate/solid');
  });

  it('returns Solid and Svelte examples for the new intents', async () => {
    expect((await call('get_intent', { name: 'hover', framework: 'solid' })).text).toContain(
      'ref={intent(',
    );
    expect((await call('get_intent', { name: 'press', framework: 'svelte' })).text).toContain(
      '{@attach intent(',
    );
  });

  it('lists the new intents and palettes', async () => {
    const { text } = await call('list_intents');
    for (const id of [
      'hover',
      'focus',
      'progress',
      'count',
      'loading',
      'typing',
      'scroll',
      'snap',
      'palettes',
    ]) {
      expect(text).toContain(id);
    }
  });

  it('finds scroll presets and the crisp palette', async () => {
    expect((await call('search_docs', { query: 'parallax' })).text).toContain('scroll');
    expect((await call('get_intent', { name: 'palettes' })).text).toContain('crisp');
  });

  it('lists the attributes for stacking and the new intents', async () => {
    const { text } = await call('search_docs', { query: 'data-sonimate-tilt' });
    expect(text).toContain('data-sonimate-tilt');
    expect((await call('search_docs', { query: 'press hover' })).text).toContain('data-sonimate');
  });
});
