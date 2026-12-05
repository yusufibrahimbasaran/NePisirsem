import React from 'react';
import { Clock, Flame, Utensils, Heart, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
import { INGREDIENTS } from '../data/ingredientsData';
import { analyzeDietaryTags } from '../utils/nutritionCalculator';
import RecipeCover from './RecipeCover';
import IngredientThumb from './IngredientThumb';

export default function RecipeCard({ 
  recipe, 
  onSelect, 
  isFavorite, 
  onToggleFavorite, 
  onAddMissingToShopping 
}) {
  const { match } = recipe;
  const isFullyCookable = match?.isFullyCookable;
  const matchPercentage = match?.matchPercentage || 0;
  const missingCount = match?.missingCount || 0;

  const totalTime = recipe.prepTime + recipe.cookTime;

  // Get missing ingredient names
  const missingNames = (match?.missingRequired || []).map(req => {
    const found = INGREDIENTS.find(i => i.id === req.id);
    return found ? found.name : req.id;
  });

  return (
    <div className="recipe-card">
      <RecipeCover
        recipe={recipe}
        className="recipe-card-cover"
        style={{ minHeight: '132px', cursor: 'pointer' }}
        onClick={() => onSelect(recipe)}
      >
        <div className="recipe-emoji-avatar">
          <IngredientThumb item={{ icon: recipe.imageEmoji || '🍲', name: recipe.title }} size={34} plain />
        </div>

        <span className="recipe-category-pill">
          {recipe.category}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', position: 'relative', zIndex: 1 }}>
          {recipe.isCustom && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.92)',
              color: '#b45309',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '4px 8px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.14)'
            }}>
              <span>⭐</span>
              <span>Özel</span>
            </div>
          )}

          {isFullyCookable ? (
            <div className="match-badge full" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
              <CheckCircle2 size={14} />
              <span>Tam Eşleşme</span>
            </div>
          ) : missingCount <= 2 ? (
            <div className="match-badge high" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
              <AlertCircle size={14} />
              <span>{missingCount} Eksik</span>
            </div>
          ) : (
            <div className="match-badge" style={{ background: 'rgba(255,255,255,0.9)', color: '#1f1a14' }}>
              <span>%{matchPercentage}</span>
            </div>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(recipe.id);
            }}
            style={{
              padding: '7px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.9)',
              color: isFavorite ? '#dc2626' : '#5c5246',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.14)'
            }}
            aria-label="Favorilere ekle"
          >
            <Heart size={17} fill={isFavorite ? '#dc2626' : 'none'} />
          </button>
        </div>
      </RecipeCover>

      <div className="recipe-card-body" onClick={() => onSelect(recipe)} style={{ cursor: 'pointer' }}>
        <h3 className="recipe-title">{recipe.title}</h3>
        <p className="recipe-desc">{recipe.description}</p>

        <div className="recipe-meta-row">
          <div className="recipe-meta-item">
            <Clock size={15} />
            <span>{totalTime} dk</span>
          </div>
          <div className="recipe-meta-item">
            <Utensils size={15} />
            <span>{recipe.difficulty}</span>
          </div>
          <div className="recipe-meta-item">
            <Flame size={15} />
            <span>{recipe.calories} kcal</span>
          </div>
        </div>

        {/* Dietary & Macro Pills */}
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', margin: '0.2rem 0' }}>
          {analyzeDietaryTags(recipe).slice(0, 3).map(tag => (
            <span
              key={tag.id}
              style={{
                fontSize: '0.725rem',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px'
              }}
            >
              <span>{tag.icon}</span>
              <span>{tag.label}</span>
            </span>
          ))}
        </div>

        {missingCount > 0 && (
          <div className="missing-ingredients-tag">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Eksik: {missingNames.slice(0, 2).join(', ')}{missingNames.length > 2 ? ` +${missingNames.length - 2}` : ''}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddMissingToShopping(match.missingRequired);
                }}
                style={{
                  color: 'var(--warning-text)',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  background: 'var(--bg-secondary)',
                  padding: '2px 6px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)'
                }}
                title="Eksikleri Alışveriş Listesine Ekle"
              >
                <ShoppingBag size={12} />
                <span>Listeye Ekle</span>
              </button>
            </div>
          </div>
        )}

        <button 
          className={`btn btn-sm ${isFullyCookable ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: '100%', marginTop: 'auto', fontWeight: 700 }}
          onClick={() => onSelect(recipe)}
        >
          Tarifi Gör & Pişir
        </button>
      </div>
    </div>
  );
}
