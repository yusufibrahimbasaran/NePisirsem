/**
 * Tarif kategorisi ve kimliğine göre tutarlı, iştah açıcı mutfak gradyanları.
 * Her tarifin görsel kapağı kendi özgün yemek ikonu ve kategori paletiyle oluşturulur.
 */

export const CATEGORY_GRADIENTS = {
  'Çorbalar': [
    'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
    'linear-gradient(135deg, #ea580c 0%, #9a3412 100%)',
    'linear-gradient(135deg, #ca8a04 0%, #a16207 100%)',
  ],
  'Etli ve Tavuklu Ana Yemekler': [
    'linear-gradient(135deg, #e0533c 0%, #b32d1b 100%)',
    'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
    'linear-gradient(135deg, #c2410c 0%, #7c2d12 100%)',
  ],
  'Sebze ve Zeytinyağlı Yemekler': [
    'linear-gradient(135deg, #2f7d57 0%, #1d573b 100%)',
    'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
    'linear-gradient(135deg, #059669 0%, #065f46 100%)',
  ],
  'Dolmalar, Sarmalar, Kebaplar ve Köfteler': [
    'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%)',
    'linear-gradient(135deg, #c2410c 0%, #9a3412 100%)',
    'linear-gradient(135deg, #e0533c 0%, #991b1b 100%)',
  ],
  'Hamur İşleri ve Börekler': [
    'linear-gradient(135deg, #ca8a04 0%, #9a5b13 100%)',
    'linear-gradient(135deg, #d97706 0%, #92400e 100%)',
    'linear-gradient(135deg, #b45309 0%, #78350f 100%)',
  ],
  'Pilavlar ve Makarna Yemekleri': [
    'linear-gradient(135deg, #eab308 0%, #a16207 100%)',
    'linear-gradient(135deg, #d97706 0%, #92400e 100%)',
    'linear-gradient(135deg, #ea580c 0%, #9a3412 100%)',
  ],
  'Kahvaltılıklar': [
    'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
    'linear-gradient(135deg, #e0533c 0%, #9a3412 100%)',
  ],
  'Tatlılar': [
    'linear-gradient(135deg, #be185d 0%, #831843 100%)',
    'linear-gradient(135deg, #db2777 0%, #9d174d 100%)',
    'linear-gradient(135deg, #9333ea 0%, #6b21a8 100%)',
  ],
  'Salatalar ve Mezeler': [
    'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
    'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
  ],
};

function hashId(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getCategoryGradient(category, recipeId = '') {
  const variants = CATEGORY_GRADIENTS[category];
  if (!variants || variants.length === 0) {
    return 'linear-gradient(135deg, #e0533c 0%, #b32d1b 100%)';
  }
  const index = hashId(recipeId) % variants.length;
  return variants[index];
}
