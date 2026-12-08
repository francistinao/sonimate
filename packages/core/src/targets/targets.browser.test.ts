import { describe, expect, it } from 'vitest';
import { resolveTarget } from './registry.ts';

function element(): HTMLDivElement {
  const div = document.createElement('div');
  document.body.append(div);
  return div;
}

describe('DOM targets', () => {
  it('writes individual transforms and opacity to the style', () => {
    const div = element();
    resolveTarget(div).write({ scale: 0.5, translate: '10px 20px', opacity: 0.25 });
    expect(div.style.scale).toBe('0.5');
    expect(div.style.translate).toBe('10px 20px');
    expect(div.style.opacity).toBe('0.25');
  });

  it('writes custom properties', () => {
    const div = element();
    resolveTarget(div).write({ '--progress': 0.3 });
    expect(div.style.getPropertyValue('--progress')).toBe('0.3');
  });

  it('reads inline style first, then computed style, with neutral transform defaults', () => {
    const div = element();
    const target = resolveTarget(div);
    expect(Number(target.read('opacity'))).toBe(1);
    expect(target.read('scale')).toBe(1);
    div.style.scale = '0.8';
    expect(target.read('scale')).toBe('0.8');
  });

  it('only offers WAAPI for compositor-friendly properties', () => {
    const target = resolveTarget(element());
    expect(target.supportsWaapi(['opacity', 'scale'])).toBe(true);
    expect(target.supportsWaapi(['width'])).toBe(false);
  });

  it('writes SVG attributes and keeps style keys on the style', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    document.body.append(svg);
    const target = resolveTarget(svg);
    target.write({ r: 12, opacity: 0.5 });
    expect(svg.getAttribute('r')).toBe('12');
    expect(svg.style.opacity).toBe('0.5');
    expect(target.element).toBe(svg);
  });
});
