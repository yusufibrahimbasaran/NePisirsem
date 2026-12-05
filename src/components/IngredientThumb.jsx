import React, { useState } from 'react';
import { getEmojiSvgUrl, getIngredientTint } from '../utils/ingredientVisuals';

/**
 * Malzeme ve yemek ikonları için yüksek çözünürlüklü vektör ikon bileşeni.
 * Her öğe kendi özgün ikonunu kullanır; çevrimdışı durumda yerel emojiye döner.
 */
export default function IngredientThumb({ item, size = 22, plain = false }) {
  const [failed, setFailed] = useState(false);
  const emoji = item?.icon || '🥘';
  const svgUrl = getEmojiSvgUrl(emoji);
  const tint = getIngredientTint(item?.category);

  const innerSize = plain ? size : Math.round(size * 0.68);

  const iconNode = !svgUrl || failed ? (
    <span style={{ fontSize: `${innerSize}px`, lineHeight: 1 }}>
      {emoji}
    </span>
  ) : (
    <img
      src={svgUrl}
      alt={item?.name || 'İkon'}
      loading="lazy"
      onError={() => setFailed(true)}
      style={{
        width: `${innerSize}px`,
        height: `${innerSize}px`,
        objectFit: 'contain',
        flexShrink: 0,
        display: 'block'
      }}
    />
  );

  if (plain) {
    return iconNode;
  }

  return (
    <span
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: tint.bg,
        border: `1px solid ${tint.border}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {iconNode}
    </span>
  );
}
