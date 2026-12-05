import React, { useState, useMemo } from 'react';
import {
  Search,
  Trash2,
  Sparkles,
  Carrot,
  Beef,
  Egg,
  Wheat,
  Flame,
  Check,
  ArrowRight,
  PackagePlus,
  Apple,
  Clock,
  Dices,
  X,
  Fish,
  Droplet,
  Cake
} from 'lucide-react';
import { INGREDIENTS, INGREDIENT_CATEGORIES } from '../data/ingredientsData';
import { matchesSearch } from '../utils/textUtils';
import { triggerHapticImpact } from '../utils/haptics';
import RecipeCover from './RecipeCover';
import IngredientThumb from './IngredientThumb';

export default function PantrySection({
  selectedIngredients,
  toggleIngredient,
  clearIngredients,
  cookableCount,
  cookableRecipes = [],
  onSelectRecipe,
  onViewRecipes,
  onOpenWheel
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryIconMap = {
    all: <Sparkles size={15} />,
    sebzeler: <Carrot size={15} />,
    meyveler: <Apple size={15} />,
    et_tavuk: <Beef size={15} />,
    balik_deniz: <Fish size={15} />,
    sut_urunleri: <Egg size={15} />,
    bakliyatlar: <PackagePlus size={15} />,
    tahillar_unlu: <Wheat size={15} />,
    kuruyemis_tohum: <Sparkles size={15} />,
    yaglar_sivi: <Droplet size={15} />,
    baharatlar: <Flame size={15} />,
    salca_sos: <PackagePlus size={15} />,
    tatli_pastacilik: <Cake size={15} />,
    yumurta_diger: <Egg size={15} />,
  };

  const selectedItems = useMemo(() => {
    const selectedSet = new Set(selectedIngredients);
    return INGREDIENTS.filter(item => selectedSet.has(item.id));
  }, [selectedIngredients]);

  const filteredIngredients = useMemo(() => {
    return INGREDIENTS.filter(item => {
      const matchCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchSearch = matchesSearch(item.name, searchQuery);
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const featuredCookable = useMemo(() => cookableRecipes.slice(0, 8), [cookableRecipes]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      {/* Compact Action Hero */}
      <div className="hero-banner">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', position: 'relative', zIndex: 1 }}>
          <div>
            <h1 className="hero-title" style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>
              Bugün Ne Pişirsem?
            </h1>
            <p className="hero-subtitle" style={{ marginBottom: '0.9rem', fontSize: '0.88rem' }}>
              {cookableCount > 0
                ? `Dolabındaki ${selectedIngredients.length} malzemeyle ${cookableCount} tarif hemen pişirmeye hazır.`
                : 'Dolabındaki malzemeleri seç, sana uygun tarifleri anında çıkaralım.'}
            </p>
          </div>
        </div>

        <div className="hero-stats">
          {cookableCount > 0 ? (
            <button
              type="button"
              onClick={onViewRecipes}
              className="hero-stat-pill success"
              style={{ cursor: 'pointer' }}
            >
              <span>🍳</span>
              <span>{cookableCount} Tarifi Gör</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <div className="hero-stat-pill">
              <span>🧺</span>
              <span>{selectedIngredients.length} Malzeme Seçili</span>
            </div>
          )}

          {onOpenWheel && (
            <button
              type="button"
              onClick={onOpenWheel}
              className="hero-stat-pill"
              style={{ cursor: 'pointer' }}
            >
              <Dices size={15} />
              <span>Kararsızım, Çark Çevir</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Carousel: Immediately Cookable Dishes */}
      {featuredCookable.length > 0 && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              Hemen Pişirebileceklerin
            </h2>
            <button
              type="button"
              onClick={onViewRecipes}
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              <span>Tümü ({cookableCount})</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="home-carousel">
            {featuredCookable.map(recipe => (
                <div
                  key={recipe.id}
                  className="home-mini-card"
                  onClick={() => onSelectRecipe && onSelectRecipe(recipe)}
                >
                  <RecipeCover
                    recipe={recipe}
                    style={{
                      padding: '0.85rem 0.9rem',
                      minHeight: '96px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span style={{
                      fontSize: '1.65rem',
                      width: '42px',
                      height: '42px',
                      borderRadius: '14px',
                      background: 'rgba(255,255,255,0.92)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <IngredientThumb item={{ icon: recipe.imageEmoji || '🍲', name: recipe.title }} size={26} plain />
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: '#1c5439',
                      background: '#ebf7f0',
                      padding: '3px 8px',
                      borderRadius: '999px',
                      position: 'relative',
                      zIndex: 1,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.14)'
                    }}>
                      Hazır
                    </span>
                  </RecipeCover>
                  <div style={{ padding: '0.75rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    <div style={{
                      fontSize: '0.92rem',
                      fontWeight: 800,
                      color: 'var(--text-primary)',
                      lineHeight: 1.25,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {recipe.title}
                    </div>
                    <div style={{
                      marginTop: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      fontWeight: 600
                    }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Clock size={12} /> {recipe.prepTime + recipe.cookTime} dk
                      </span>
                      <span>• {recipe.calories} kcal</span>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        </section>
      )}

      {/* Selected Pantry Summary + Quick Presets */}
      <section style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Dolabım ({selectedIngredients.length})
          </span>
          {selectedIngredients.length > 0 && (
            <button
              type="button"
              onClick={clearIngredients}
              style={{
                color: 'var(--danger)',
                fontSize: '0.8rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Trash2 size={13} />
              <span>Temizle</span>
            </button>
          )}
        </div>

        {/* Selected Chips */}
        {selectedItems.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {selectedItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHapticImpact();
                  toggleIngredient(item.id);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.32rem 0.65rem',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--primary-light)',
                  border: '1px solid rgba(224, 83, 60, 0.35)',
                  color: 'var(--primary-dark)',
                  fontSize: '0.78rem',
                  fontWeight: 700
                }}
              >
                <IngredientThumb item={item} size={18} />
                <span>{item.name}</span>
                <X size={12} />
              </button>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Henüz malzeme seçmedin. Aşağıdan evindeki malzemelere dokunarak kolayca ekleyebilirsin.
          </div>
        )}
      </section>

      {/* Compact Ingredient Picker */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
            Malzeme Ekle / Çıkar
          </h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filteredIngredients.length} çeşit
          </span>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search
            size={18}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '0.95rem', pointerEvents: 'none' }}
          />
          <input
            type="text"
            placeholder="Malzeme ara (domates, kıyma, yumurta...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem 0.75rem 2.65rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-sm)'
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '0.65rem',
                color: 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.25rem 0.55rem',
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              Temizle
            </button>
          )}
        </div>

        {/* Category Chips Scroll */}
        <div className="category-scroll">
          {INGREDIENT_CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-chip ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {categoryIconMap[cat.id]}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Compact Pill Grid */}
        <div className="ingredient-pill-grid">
          {filteredIngredients.map(item => {
            const isSelected = selectedIngredients.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`ingredient-pill ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  triggerHapticImpact();
                  toggleIngredient(item.id);
                }}
              >
                <IngredientThumb item={item} size={22} />
                <span>{item.name}</span>
                {isSelected && <Check size={14} strokeWidth={3} color="var(--primary)" />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
