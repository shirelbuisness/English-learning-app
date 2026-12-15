import { describe, expect, it } from 'vitest';
import { units } from '../content/index.ts';
import { hasPicture } from './Illustration.tsx';

describe('illustrations', () => {
  it('exist for every word image used by the course', () => {
    const missing = units.flatMap((u) => u.words).filter((w) => w.imageId && !hasPicture(w.imageId));
    expect(missing.map((w) => `${w.id}: ${w.imageId}`)).toEqual([]);
  });
});
