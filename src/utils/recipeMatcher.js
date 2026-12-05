import { matchesSearch } from './textUtils';
import { analyzeDietaryTags } from './nutritionCalculator';
import { INGREDIENTS } from '../data/ingredientsData';

const INGREDIENT_NAME_MAP = new Map(INGREDIENTS.map(item => [item.id, item.name]));

// Mutfakta birbirinin yerine doğrudan kullanılabilen malzeme eşdeğerlik grupları
const EQUIVALENCE_GROUPS = [
  ['sut', 'tam_yagli_sut', 'laktozsuz_sut'],
  ['yogurt', 'suzme_yogurt', 'ev_yogurdu'],
  ['tereyagi', 'tuzsuz_tereyagi'],
  ['krema', 'krema_sivi'],
  ['beyaz_peynir', 'ezine_peyniri', 'keci_peyniri', 'koyun_peyniri'],
  ['kasar_peyniri', 'eski_kasar', 'dil_peyniri', 'cecil_peyniri', 'orgu_peyniri'],
  ['lor_peyniri', 'cokelek'],
  ['tulum_peyniri', 'mihalic_peyniri'],
  ['mozzarella', 'mozzarella_peyniri'],
  ['pirinc', 'baldo_pirinc', 'osmancik_pirinc'],
  ['bulgur', 'pilavlik_bulgur', 'koftelik_bulgur', 'ince_bulgur', 'iri_bulgur', 'firik_bulguru', 'siyez_bulguru'],
  ['sehriye', 'tel_sehriye', 'yildiz_sehriye'],
  ['makarna', 'spagetti'],
  ['un', 'tam_bugday_unu', 'kepekli_un'],
  ['nisasta', 'misir_nisastasi', 'bugday_nisastasi', 'gida_nisastasi'],
  ['ekmek', 'bayat_ekmek'],
  ['galeta_unu', 'ekmek_kirintisi'],
  ['yufka', 'boreklik_yufka', 'baklavalik_yufka'],
  ['yulaf', 'yulaf_ezmesi'],
  ['kiyma', 'kuzu_kiyma'],
  ['kusbasi_et', 'dana_kusbasi_yagsiz', 'dana_haslamalik_et', 'dana_incik', 'dana_dos', 'kuzu_kusbasi', 'kuzu_kol', 'kuzu_incik'],
  ['biftek', 'dana_antrikot'],
  ['tavuk_but', 'tavuk_baget', 'tavuk_kalca', 'tavuk_pirzola', 'butun_tavuk'],
  ['et_suyu', 'tavuk_suyu'],
  ['domates', 'ceri_domates'],
  ['domates_rendesi', 'domates_konservesi', 'domates_puresi'],
  ['biber_yesil', 'biber_carliston'],
  ['biber_kapya', 'kirmizi_kapya_biber'],
  ['biber_salcasi', 'aci_biber_salcasi', 'tatli_biber_salcasi'],
  ['kabak', 'sakiz_kabagi', 'dolmalik_kabak'],
  ['mantar', 'mantar_kultur', 'mantar_istiridye'],
  ['sogan', 'kirmizi_sogan', 'arpacik_sogan'],
  ['sarimsak', 'taze_sarimsak'],
  ['turp', 'kirmizi_turp'],
  ['marul', 'gobek_marul'],
  ['elma', 'yesil_elma'],
  ['kuru_uzum', 'kus_uzumu'],
  ['aycicek_yagi', 'misirozu_yagi'],
  ['sirke', 'elma_sirkesi', 'beyaz_sirke'],
  ['limon', 'limon_suyu'],
  ['bal', 'pekmez', 'uzum_pekmezi_sucuk', 'dut_pekmezi'],
  ['tuz', 'kaya_tuzu'],
  ['pul_biber', 'isot'],
  ['kirmizi_toz_biber', 'tatli_toz_biber', 'aci_toz_biber'],
  ['maya', 'yas_maya'],
  ['vanilya', 'vanilya_ozutu'],
  ['seker', 'pudra_sekeri', 'esmer_seker'],
  ['kakao', 'kakao_damla', 'bitter_cikolata', 'sutlu_cikolata'],
  ['turshu', 'tursu_salatalik'],
  ['bakla', 'ic_bakla'],
  ['borulce', 'borulce_kurusu'],
  ['zeytin', 'siyah_zeytin', 'yesil_zeytin'],
];

const EQUIVALENCE_MAP = new Map();
for (const group of EQUIVALENCE_GROUPS) {
  for (const id of group) {
    if (!EQUIVALENCE_MAP.has(id)) {
      EQUIVALENCE_MAP.set(id, new Set());
    }
    const targetSet = EQUIVALENCE_MAP.get(id);
    for (const peer of group) {
      targetSet.add(peer);
    }
  }
}

/**
 * Seçili malzeme ID'lerini mutfak eşdeğerleriyle genişletir.
 * Örn: ['baldo_pirinc', 'tam_yagli_sut'] -> Set(['baldo_pirinc', 'pirinc', 'osmancik_pirinc', 'tam_yagli_sut', 'sut', 'laktozsuz_sut'])
 *
 * @param {string[]} selectedIngredientIds
 * @returns {Set<string>}
 */
export function expandEquivalentIngredients(selectedIngredientIds = []) {
  const expanded = new Set(selectedIngredientIds);
  for (const id of selectedIngredientIds) {
    const peers = EQUIVALENCE_MAP.get(id);
    if (peers) {
      for (const peer of peers) {
        expanded.add(peer);
      }
    }
  }
  return expanded;
}

export function calculateRecipeMatch(recipe, selectedIngredientIds) {
  const selectedSet = expandEquivalentIngredients(selectedIngredientIds);
  
  const totalRequired = recipe.requiredIngredients.length;
  if (totalRequired === 0) {
    return {
      matchPercentage: 100,
      matchedRequired: [],
      missingRequired: [],
      matchedOptional: [],
      missingOptional: [],
      isFullyCookable: true,
      missingCount: 0,
    };
  }

  const matchedRequired = [];
  const missingRequired = [];

  recipe.requiredIngredients.forEach((req) => {
    if (selectedSet.has(req.id)) {
      matchedRequired.push(req);
    } else {
      missingRequired.push(req);
    }
  });

  const matchedOptional = [];
  const missingOptional = [];

  (recipe.optionalIngredients || []).forEach((opt) => {
    if (selectedSet.has(opt.id)) {
      matchedOptional.push(opt);
    } else {
      missingOptional.push(opt);
    }
  });

  // Calculate percentage: required ingredients have 85% weight, optional have 15%
  const reqPercentage = (matchedRequired.length / totalRequired) * 100;
  
  let totalPercentage = reqPercentage;
  if (recipe.optionalIngredients && recipe.optionalIngredients.length > 0) {
    const optPercentage = (matchedOptional.length / recipe.optionalIngredients.length) * 100;
    totalPercentage = Math.round((reqPercentage * 0.85) + (optPercentage * 0.15));
  } else {
    totalPercentage = Math.round(reqPercentage);
  }

  const isFullyCookable = missingRequired.length === 0;

  return {
    matchPercentage: totalPercentage,
    matchedRequired,
    missingRequired,
    matchedOptional,
    missingOptional,
    isFullyCookable,
    missingCount: missingRequired.length,
  };
}

export function sortAndFilterRecipes(recipes, selectedIngredientIds, options = {}) {
  const {
    category = 'all',
    maxTime = null,
    difficulty = 'all',
    filterMode = 'all', // 'all', 'ready', 'almost', 'custom', 'favorites'
    dietaryFilter = 'all', // 'all', 'vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'high_protein', 'low_calorie'
    searchQuery = '',
    tag = null,
    favorites = [],
  } = options;

  const results = recipes.map((recipe) => {
    const match = calculateRecipeMatch(recipe, selectedIngredientIds);
    return {
      ...recipe,
      match,
    };
  });

  return results
    .filter((recipe) => {
      // Search Query
      if (searchQuery.trim()) {
        const matchTitle = matchesSearch(recipe.title, searchQuery);
        const matchDesc = matchesSearch(recipe.description, searchQuery);
        const matchCat = matchesSearch(recipe.category, searchQuery);
        const matchCuisine = matchesSearch(recipe.cuisine, searchQuery);
        const matchIng = recipe.requiredIngredients.some(i =>
          matchesSearch(i.id, searchQuery) ||
          matchesSearch(INGREDIENT_NAME_MAP.get(i.id) || '', searchQuery) ||
          matchesSearch(i.amount, searchQuery)
        );
        const matchOpt = (recipe.optionalIngredients || []).some(i =>
          matchesSearch(i.id, searchQuery) ||
          matchesSearch(INGREDIENT_NAME_MAP.get(i.id) || '', searchQuery)
        );
        const matchTag = (recipe.tags || []).some(t => matchesSearch(t, searchQuery));
        if (!matchTitle && !matchDesc && !matchCat && !matchCuisine && !matchIng && !matchOpt && !matchTag) return false;
      }

      // Category filter
      if (category !== 'all' && recipe.category !== category) {
        return false;
      }

      // Dietary filter
      if (dietaryFilter && dietaryFilter !== 'all') {
        const recipeDietTags = analyzeDietaryTags(recipe).map(t => t.id);
        if (!recipeDietTags.includes(dietaryFilter)) {
          return false;
        }
      }

      // Tag filter
      if (tag && !recipe.tags.includes(tag)) {
        return false;
      }

      // Max Cooking Time
      if (maxTime && (recipe.prepTime + recipe.cookTime) > maxTime) {
        return false;
      }

      // Difficulty
      if (difficulty !== 'all' && recipe.difficulty !== difficulty) {
        return false;
      }

      // Filter Mode
      if (filterMode === 'ready' && !recipe.match.isFullyCookable) {
        return false;
      }
      if (filterMode === 'almost' && recipe.match.missingCount > 2) {
        return false;
      }
      if (filterMode === 'custom' && !recipe.isCustom) {
        return false;
      }
      if (filterMode === 'favorites' && !favorites.includes(recipe.id)) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      // Prioritize match percentage
      if (b.match.matchPercentage !== a.match.matchPercentage) {
        return b.match.matchPercentage - a.match.matchPercentage;
      }
      // Then fewest missing ingredients
      if (a.match.missingCount !== b.match.missingCount) {
        return a.match.missingCount - b.match.missingCount;
      }
      // Then cooking time
      return (a.prepTime + a.cookTime) - (b.prepTime + b.cookTime);
    });
}
