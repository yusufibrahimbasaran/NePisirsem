import React, { useState } from 'react';
import { getCategoryGradient } from '../utils/recipeVisuals';
import { getEmojiSvgUrl } from '../utils/ingredientVisuals';

/**
 * Tarif kartları, ana sayfa şeridi ve detay modalı için ortak görsel kapak.
 * Her tarif kendi kategorisine özgü gradyan ve kendi yemeğine ait vektör illüstrasyon ile gösterilir.
 */
export default function RecipeCover({
  recipe,
  className = '',
  style = {},
  onClick,
  children
}) {
  const [watermarkFailed, setWatermarkFailed] = useState(false);
  const gradient = getCategoryGradient(recipe?.category, recipe?.id);
  const emoji = recipe?.imageEmoji || '🍲';
  const watermarkUrl = getEmojiSvgUrl(emoji);

  return (
    <div
      className={className}
      onClick={onClick}
      style={{
        position: 'relative',
        background: gradient,
        overflow: 'hidden',
        ...style
      }}
    >
      {/* Subtle decorative radial spotlight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 18% 45%, rgba(255, 255, 255, 0.22) 0%, rgba(0, 0, 0, 0.14) 100%)',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Subtle recipe-specific vector watermark */}
      {!watermarkFailed && watermarkUrl && (
        <img
          src={watermarkUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={() => setWatermarkFailed(true)}
          style={{
            position: 'absolute',
            right: '-10px',
            bottom: '-14px',
            width: '92px',
            height: '92px',
            opacity: 0.16,
            transform: 'rotate(-12deg)',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      )}

      {children}
    </div>
  );
}
