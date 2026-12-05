/**
 * Malzeme kategorilerine göre yumuşak arka plan renkleri ve vektör ikon yardımcıları.
 */

const CATEGORY_TINTS = {
  sebzeler: { bg: '#eaf8ef', border: '#bde8cc' },
  meyveler: { bg: '#fdf0f6', border: '#f9cbe0' },
  et_tavuk: { bg: '#fdeeed', border: '#f8cbc6' },
  balik_deniz: { bg: '#eaf6fc', border: '#bae0f5' },
  sut_urunleri: { bg: '#fff8e6', border: '#fde3a7' },
  bakliyatlar: { bg: '#f5efe6', border: '#dfd0bc' },
  tahillar_unlu: { bg: '#fef3e2', border: '#fad5a5' },
  kuruyemis_tohum: { bg: '#f6efe8', border: '#e2ceb8' },
  yaglar_sivi: { bg: '#f3f7e8', border: '#d6e3b5' },
  baharatlar: { bg: '#fff1eb', border: '#fbcbb7' },
  salca_sos: { bg: '#fdece8', border: '#f7c5b8' },
  tatli_pastacilik: { bg: '#f9eff8', border: '#ebd0e8' },
  yumurta_diger: { bg: '#f1f5f9', border: '#cbd5e1' },
};

export function getIngredientTint(category) {
  return CATEGORY_TINTS[category] || { bg: '#f3ede3', border: '#e2d8c8' };
}

/**
 * Verilen emoji karakterini Twemoji SVG URL'sine çevirir.
 * Çevrimdışı durumda veya yüklenememe halinde bileşen otomatik olarak yerel emojiye döner.
 */
export function getEmojiSvgUrl(emoji) {
  if (!emoji) return null;
  const codePoints = Array.from(emoji)
    .map((char) => char.codePointAt(0)?.toString(16))
    .filter((hex) => hex && hex !== 'fe0f');

  if (codePoints.length === 0) return null;
  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codePoints.join('-')}.svg`;
}
