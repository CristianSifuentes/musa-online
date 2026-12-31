import { describe, expect, it } from 'vitest';
import { featureDesigner } from './designers';
import { piece } from './testing';

describe('featureDesigner', () => {
  const items = [
    piece({ id: 'a', artist: 'Ana', category: 'illustration', price: 40, image: 'poster', rank: 0 }),
    piece({ id: 'b', artist: 'Ana', category: 'painting', price: 900, image: 'second', rank: 2 }),
    piece({ id: 'c', artist: 'Ana', category: 'painting', price: 800, image: 'first', rank: 1 })
  ];

  it('pictures an artist with a painting before a poster, and the first of them', () => {
    expect(featureDesigner(items, 'Ana')?.image).toBe('first');
  });

  it('gives the lowest price, and null for someone without pieces', () => {
    expect(featureDesigner(items, 'Ana')?.from).toBe(40);
    expect(featureDesigner(items, 'Nadie')).toBeNull();
  });
});
