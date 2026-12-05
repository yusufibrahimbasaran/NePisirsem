import { describe, it, expect } from 'vitest';
import { generateChefSuggestion } from '../aiChefAssistant';

describe('aiChefAssistant - generateChefSuggestion', () => {
  it('boş malzeme listesinde null döndürmeli', () => {
    expect(generateChefSuggestion([])).toBeNull();
  });

  it('tatlı & meyve malzemelerinde güveç yerine tatlı önerisi üretmeli', () => {
    const sweetItems = [
      { id: 'cilek', name: 'Çilek', category: 'meyveler' },
      { id: 'sut', name: 'Süt', category: 'sut_urunleri' },
      { id: 'seker', name: 'Toz Şeker', category: 'tatli_pastacilik' }
    ];
    const res = generateChefSuggestion(sweetItems);
    expect(res).not.toBeNull();
    expect(res.title).toContain('Tatlı');
    expect(res.title).not.toContain('Güveç');
  });

  it('yumurta ve peynirle kahvaltılık önerisi üretmeli', () => {
    const breakfastItems = [
      { id: 'yumurta', name: 'Yumurta', category: 'yumurta_diger' },
      { id: 'kasar_peyniri', name: 'Kaşar Peyniri', category: 'sut_urunleri' }
    ];
    const res = generateChefSuggestion(breakfastItems);
    expect(res.title).toContain('Kahvaltı');
  });

  it('et ve sebze malzemeleriyle tuzlu ana yemek tavası üretmeli', () => {
    const savoryItems = [
      { id: 'tavuk_gogsu', name: 'Tavuk Göğsü', category: 'et_tavuk' },
      { id: 'biber_kapya', name: 'Kapya Biber', category: 'sebzeler' }
    ];
    const res = generateChefSuggestion(savoryItems);
    expect(res.title).toContain('Tavuk Göğsü');
    expect(res.ingredients).toEqual(['Tavuk Göğsü', 'Kapya Biber']);
  });
});
