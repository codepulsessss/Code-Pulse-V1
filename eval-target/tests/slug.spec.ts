import { slugify } from '../src/utils/slug';

describe('slugify', () => {
  it('lowercases and hyphenates words', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('trims leading and trailing separators', () => {
    expect(slugify('  --Widget 2000--  ')).toBe('widget-2000');
  });
});
