import { describe, it, expect } from 'vitest';
import { mergeShoppingItems } from '../shoppingListUtils';

describe('shoppingListUtils - mergeShoppingItems', () => {
  it('aynı ürünü aynı birimle eklerken miktarları toplamalı', () => {
    const existing = [{ id: '1', name: 'Domates (2 adet)', completed: false }];
    const { list, addedCount, mergedCount } = mergeShoppingItems(existing, [
      { name: 'Domates (3 adet)' }
    ]);

    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('Domates (5 adet)');
    expect(addedCount).toBe(0);
    expect(mergedCount).toBe(1);
  });

  it('farklı birimlerdeki aynı ürünü tek satırda birleştirmeli', () => {
    const existing = [{ id: '1', name: 'Un (2 yemek kaşığı)', completed: false }];
    const { list } = mergeShoppingItems(existing, [{ name: 'Un (1 su bardağı)' }]);

    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('Un (2 yemek kaşığı + 1 su bardağı)');
  });

  it('tamamlanmış (üstü çizili) ürün varsa yeni satır olarak eklemeli', () => {
    const existing = [{ id: '1', name: 'Süt (1 litre)', completed: true }];
    const { list, addedCount } = mergeShoppingItems(existing, [{ name: 'Süt (1 litre)' }]);

    expect(list).toHaveLength(2);
    expect(addedCount).toBe(1);
  });
});
