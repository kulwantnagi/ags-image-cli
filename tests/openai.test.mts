import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { openAISizeFor, buildOpenAIImageFields } from '../src/core/transport-openai.ts';

const parse = (s: string) => s.split('x').map(Number) as [number, number];

describe('openai-direct size mapping', () => {
  it('maps the documented landmark sizes exactly', () => {
    assert.equal(openAISizeFor('1K', '1:1'), '1024x1024');
    assert.equal(openAISizeFor('2K', '1:1'), '2048x2048');
    assert.equal(openAISizeFor('4K', '16:9'), '3840x2160');
  });

  it('obeys every GPT Image 2.6 size rule for all tiers and ratios', () => {
    const ratios = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'] as const;
    for (const size of ['1K', '2K', '4K'] as const) {
      for (const ar of ratios) {
        const [w, h] = parse(openAISizeFor(size, ar));
        const label = `${size} ${ar} -> ${w}x${h}`;
        assert.equal(w % 16, 0, label);
        assert.equal(h % 16, 0, label);
        assert.ok(Math.max(w, h) <= 3840, label);
        assert.ok(w * h <= 8_294_400 && w * h >= 655_360, label);
        assert.ok(w / h <= 3 && h / w <= 3, label);
        const [rw, rh] = ar.split(':').map(Number);
        assert.ok(Math.abs(Math.log((w / h) / (rw / rh))) < 0.02, `${label} drifts from the ratio`);
      }
    }
  });

  it('refuses ratios outside 1:3..3:1', () => {
    assert.throws(() => openAISizeFor('1K', '1:4'), /between 1:3 and 3:1/);
  });
});

describe('openai-direct request fields', () => {
  it('sends model, size, png, and only a quality the caller asked for', () => {
    const f = buildOpenAIImageFields('gpt-image-2.6-sunburst', {
      mode: 'generate', prompt: 'a fox', aspectRatio: '16:9', imageSize: '2K',
    });
    assert.equal(f.model, 'gpt-image-2.6-sunburst');
    assert.equal(f.output_format, 'png');
    assert.equal(f.size, '2720x1536');
    assert.equal(f.quality, undefined);
    const g = buildOpenAIImageFields('gpt-image-2.6-flare', {
      mode: 'generate', prompt: 'a fox', quality: 'max', negativePrompt: 'text',
    });
    assert.equal(g.quality, 'max');
    assert.match(g.prompt, /Avoid: text$/);
  });
});
