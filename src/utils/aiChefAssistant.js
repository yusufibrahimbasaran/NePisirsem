// Akıllı Şef Motoru - Eldeki malzemelerin kategorilerini analiz ederek mantıklı, tutarlı tarifler türetir

const SWEET_CATEGORIES = new Set(['meyveler', 'tatli_pastacilik']);
const SAVORY_PROTEIN_CATEGORIES = new Set(['et_tavuk', 'balik_deniz']);

function pickTemplate(selectedIngredients) {
  const categories = new Set(selectedIngredients.map(i => i.category));
  const ids = new Set(selectedIngredients.map(i => i.id));

  const hasSweet = selectedIngredients.some(i => SWEET_CATEGORIES.has(i.category));
  const hasSavoryCore =
    selectedIngredients.some(i => SAVORY_PROTEIN_CATEGORIES.has(i.category)) ||
    categories.has('sebzeler') ||
    categories.has('bakliyatlar');

  // 1. Tatlı & Meyve ağırlıklı kombinasyonlar
  if (hasSweet && !hasSavoryCore) {
    const hasFlourOrOat = ids.has('un') || ids.has('yulaf') || ids.has('yulaf_ezmesi') || ids.has('irmik');
    const mainName = selectedIngredients[0]?.name || 'Meyveli';
    if (hasFlourOrOat) {
      return {
        title: `Şefin ${mainName} Fırın Tatlısı`,
        prepTime: 10,
        cookTime: 25,
        calories: 295,
        emoji: '🍰',
        steps: [
          `Fırını 180°C'ye ısıtın; ${selectedIngredients.slice(0, 3).map(i => i.name).join(', ')} malzemelerini karıştırma kabına alın.`,
          `Kuru ve sıvı tatlı malzemelerini pürüzsüz bir kıvam alana kadar çırpın.`,
          `Yağlanmış küçük bir fırın kabına döküp üzeri hafif kızarana kadar 20-25 dakika pişirin.`,
          `Ilıklaştıktan sonra dilerseniz tarçın veya meyve parçalarıyla servis yapın.`
        ],
        chefNote: 'Tatlı malzemelerin uyumu harika! Fırından çıktıktan sonra 10 dakika dinlendirirseniz kıvamı tam oturacaktır.'
      };
    }
    return {
      title: `Şefin ${mainName} Tatlı Kasesi`,
      prepTime: 8,
      cookTime: 10,
      calories: 230,
      emoji: '🍮',
      steps: [
        `${selectedIngredients.slice(0, 3).map(i => i.name).join(', ')} malzemelerini hazırlayıp küçük parçalara doğrayın.`,
        `Süt veya yoğurt bazlı malzemeleri sos tenceresinde kısık ateşte karıştırarak kıvamlandırın (soğuk kase için doğrudan çırpın).`,
        `Meyve ve kuru yemişleri katmanlar halinde kaselere paylaştırın.`,
        `Buzdolabında 15 dakika soğutup ferah şekilde servis yapın.`
      ],
      chefNote: 'Doğal meyve ve tatlı malzemeleriyle rafine şekersiz veya hafif bir tatlı alternatifi elde ettiniz.'
    };
  }

  // 2. Deniz Ürünü ağırlıklı
  if (categories.has('balik_deniz')) {
    const fish = selectedIngredients.find(i => i.category === 'balik_deniz');
    return {
      title: `Şefin Limonlu & Soslu ${fish?.name || 'Balık'} Tavası`,
      prepTime: 10,
      cookTime: 18,
      calories: 320,
      emoji: '🐟',
      steps: [
        `${fish?.name || 'Deniz ürününü'} temizleyip zeytinyağı, sarımsak ve baharatlarla 10 dakika harmanlayın.`,
        `Elinizdeki sebzeleri (${selectedIngredients.filter(i => i.category === 'sebzeler').slice(0, 2).map(i => i.name).join(', ') || 'soğan, biber'}) iri dilimleyip tavaya veya fırın kağıdına yayın.`,
        `Orta-yüksek ateşte veya 200°C fırında 15-18 dakika suyunu kaybetmeden pişirin.`,
        `Taze limon suyu ve yeşillik eşliğinde sıcak servis yapın.`
      ],
      chefNote: 'Deniz ürünlerini fazla pişirmemek sulu ve yumuşak kalmasının en önemli sırrıdır.'
    };
  }

  // 3. Kahvaltılık (Yumurta + Peynir / Sucuk / Domates, et/bakliyat yok)
  if (ids.has('yumurta') && !categories.has('bakliyatlar') && !ids.has('kusbasi_et') && !ids.has('tavuk_gogsu')) {
    const mainName = selectedIngredients.find(i => i.id !== 'yumurta')?.name || 'Yumurtalı';
    return {
      title: `Şefin ${mainName} Kahvaltı Tavası`,
      prepTime: 7,
      cookTime: 10,
      calories: 275,
      emoji: '🍳',
      steps: [
        `Tavada az yağ veya tereyağını ısıtıp doğranmış sebze/şarküteri malzemelerini 3-4 dakika soteleyin.`,
        `Yumurtaları üzerine kırın veya çırparak dökün.`,
        `Peynir ve baharatları ekleyip kapağı kapalı şekilde 3-4 dakika pişirin.`,
        `Sıcak ekmek eşliğinde doğrudan tavada servis yapın.`
      ],
      chefNote: 'Kahvaltılık malzemeleriniz tek tavada 10 dakikada doyurucu bir öğüne dönüşüyor.'
    };
  }

  // 4. Bakliyat / Tencere / Salata
  if (categories.has('bakliyatlar') && !categories.has('et_tavuk')) {
    const legume = selectedIngredients.find(i => i.category === 'bakliyatlar');
    return {
      title: `Şefin ${legume?.name || 'Bakliyatlı'} Ev Tenceresi`,
      prepTime: 12,
      cookTime: 25,
      calories: 290,
      emoji: '🍲',
      steps: [
        `Soğan ve varsa sebzeleri zeytinyağında 4 dakika yumuşayana kadar soteleyin.`,
        `${legume?.name || 'Bakliyat'} ve baharatları ekleyip 2 dakika çevirin.`,
        `Üzerini hafif geçecek kadar sıcak su ilave edip kısık ateşte 20 dakika özdeşleştirin.`,
        `Limon ve taze yeşilliklerle sıcak servis yapın.`
      ],
      chefNote: 'Bakliyat ve sebze uyumu hem ekonomik hem yüksek proteinli harika bir tencere yemeği çıkarır.'
    };
  }

  // 5. Et / Tavuk / Sebze Ana Yemek (Varsayılan Tuzlu)
  const mainProtein = selectedIngredients.find(i => i.category === 'et_tavuk');
  const mainItem = mainProtein?.name || selectedIngredients[0]?.name || 'Mutfak';
  return {
    title: `Şefin Özel ${mainItem} Tavası`,
    prepTime: 10,
    cookTime: 22,
    calories: 345,
    emoji: '🥘',
    steps: [
      `Ana malzemeleri (${selectedIngredients.slice(0, 3).map(i => i.name).join(', ')}) eşit büyüklükte doğrayın.`,
      `Geniş bir tavada yağı kızdırıp önce protein/sert sebzeleri yüksek ateşte 4-5 dakika mühürleyin.`,
      `Kalan sebzeleri ve baharatları ekleyip orta ateşte 12-15 dakika lezzetler özdeşleşene kadar pişirin.`,
      `Sıcak olarak pilav, lavaş veya yoğurt eşliğinde servis edin.`
    ],
    chefNote: 'Elinizdeki malzemeler birbirini çok iyi dengeliyor; son dokunuşta kekik veya pul biberle aromasını güçlendirebilirsiniz.'
  };
}

export function generateChefSuggestion(selectedIngredients, preferences = {}) {
  if (!selectedIngredients || selectedIngredients.length === 0) {
    return null;
  }

  const ingredientNames = selectedIngredients.map(i => i.name);
  const mainItems = ingredientNames.slice(0, 4).join(', ');
  const tpl = pickTemplate(selectedIngredients);

  return {
    id: 'ai-recipe-' + Date.now(),
    title: tpl.title,
    description: `Dolabınızdaki ${mainItems} malzemelerinin türüne göre özel olarak kurgulanan şef tarifi.`,
    prepTime: tpl.prepTime,
    cookTime: tpl.cookTime,
    difficulty: 'Kolay',
    servings: preferences.servings || 2,
    calories: tpl.calories,
    imageEmoji: tpl.emoji,
    ingredients: ingredientNames,
    steps: tpl.steps,
    chefNote: tpl.chefNote
  };
}
