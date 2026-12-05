import React, { useState } from 'react';
import { ArrowRight, Check, Refrigerator, UtensilsCrossed, Dices, X } from 'lucide-react';

const STEPS = [
  {
    icon: <Refrigerator size={34} color="white" />,
    gradient: 'linear-gradient(135deg, #e0533c 0%, #c83e28 100%)',
    title: 'Dolabını İşaretle',
    description: 'Evdeki malzemelere dokunarak seç, sana en uygun tarifleri saniyeler içinde görelim.'
  },
  {
    icon: <UtensilsCrossed size={34} color="white" />,
    gradient: 'linear-gradient(135deg, #2f7d57 0%, #1d573b 100%)',
    title: 'Anında Tarif Bul',
    description: '97+ Türk ve dünya tarifi arasından elindeki malzemelerle hemen pişirebileceklerin öne çıkar.'
  },
  {
    icon: <Dices size={34} color="white" />,
    gradient: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
    title: 'Çarkı Çevir & Planla',
    description: 'Kararsız kaldığında Günün Çarkı\'nı çevir, eksiklerini Pazar Listesi\'ne atıp paylaş.'
  }
];

export default function OnboardingModal({ onFinish }) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div className="modal-overlay" style={{ zIndex: 120 }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '420px',
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          textAlign: 'center',
          position: 'relative'
        }}
      >
        <button
          type="button"
          onClick={onFinish}
          aria-label="Atla"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            color: 'var(--text-muted)',
            padding: '0.35rem',
            borderRadius: '50%'
          }}
        >
          <X size={20} />
        </button>

        <div
          style={{
            width: '74px',
            height: '74px',
            borderRadius: '24px',
            background: current.gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0.75rem auto 1.15rem auto',
            boxShadow: '0 12px 24px rgba(0, 0, 0, 0.14)'
          }}
        >
          {current.icon}
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          {current.title}
        </h2>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.35rem' }}>
          {current.description}
        </p>

        {/* Step dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '1.35rem' }}>
          {STEPS.map((s, idx) => (
            <span
              key={s.title}
              style={{
                width: idx === stepIndex ? '22px' : '8px',
                height: '8px',
                borderRadius: '999px',
                background: idx === stepIndex ? 'var(--primary)' : 'var(--border-color)',
                transition: 'all 0.2s ease'
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem' }}>
          {stepIndex > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={() => setStepIndex(stepIndex - 1)}
            >
              Geri
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 2 }}
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setStepIndex(stepIndex + 1);
              }
            }}
          >
            <span>{isLast ? 'Başlayalım' : 'Devam'}</span>
            {isLast ? <Check size={18} /> : <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
