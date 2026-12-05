import React from 'react';
import { ChefHat, Refrigerator, UtensilsCrossed, Dices, Wand2, ShoppingBag, Moon, Sun, User } from 'lucide-react';

export default function Header({ 
  activeTab, 
  setActiveTab, 
  pantryCount, 
  shoppingCount, 
  theme, 
  toggleTheme,
  currentUser,
  onOpenAuth
}) {
  return (
    <header className="app-header">
      <div className="header-content">
        <div 
          className="brand-logo" 
          style={{ cursor: 'pointer', flexShrink: 0 }}
          onClick={() => setActiveTab('pantry')}
        >
          <div className="brand-badge-wrapper">
            <img 
              src="/logo.jpg" 
              alt="Ne Pişirsem Logo" 
              className="brand-logo-img"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) {
                  e.currentTarget.nextElementSibling.style.display = 'flex';
                }
              }}
            />
            <div className="brand-badge fallback-badge" style={{ display: 'none' }}>
              <ChefHat size={20} />
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">
              Ne Pişirsem<span style={{ color: 'var(--primary)' }}>?</span>
            </div>
            <div className="brand-subtitle">
              Akıllı Dolap & Tarif Asistanı
            </div>
          </div>
        </div>

        <nav className="header-nav-desktop">
          <button 
            className={`nav-link ${activeTab === 'pantry' ? 'active' : ''}`}
            onClick={() => setActiveTab('pantry')}
          >
            <Refrigerator size={18} />
            <span>Dolabım</span>
            {pantryCount > 0 && (
              <span className="nav-badge" style={{ position: 'static', marginLeft: '2px' }}>
                {pantryCount}
              </span>
            )}
          </button>

          <button 
            className={`nav-link ${activeTab === 'recipes' ? 'active' : ''}`}
            onClick={() => setActiveTab('recipes')}
          >
            <UtensilsCrossed size={18} />
            <span>Tarifler</span>
          </button>

          <button 
            className={`nav-link ${activeTab === 'wheel' ? 'active' : ''}`}
            onClick={() => setActiveTab('wheel')}
          >
            <Dices size={18} />
            <span>Günün Çarkı</span>
          </button>

          <button 
            className={`nav-link ${activeTab === 'chef' ? 'active' : ''}`}
            onClick={() => setActiveTab('chef')}
          >
            <Wand2 size={18} />
            <span>Sihirli Menü</span>
          </button>

          <button 
            className={`nav-link ${activeTab === 'shopping' ? 'active' : ''}`}
            onClick={() => setActiveTab('shopping')}
          >
            <ShoppingBag size={18} />
            <span>Pazar Listesi</span>
            {shoppingCount > 0 && (
              <span className="nav-badge" style={{ position: 'static', marginLeft: '2px' }}>
                {shoppingCount}
              </span>
            )}
          </button>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          {/* User Profile / Login Pill */}
          <button
            onClick={onOpenAuth}
            className={`header-auth-btn ${currentUser ? 'logged-in' : ''}`}
            title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'Giriş Yap veya Yeni Hesap Oluştur'}
          >
            {currentUser ? (
              <>
                <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>{currentUser.avatar}</span>
                <span className="header-auth-name">
                  {currentUser.name}
                </span>
              </>
            ) : (
              <>
                <User size={15} />
                <span className="header-auth-label-full">Giriş Yap</span>
              </>
            )}
          </button>

          <button 
            className="btn-icon" 
            onClick={toggleTheme} 
            title={theme === 'dark' ? 'Açık Mod' : 'Karanlık Mod'}
            aria-label="Tema Değiştir"
            style={{ width: '38px', height: '38px', borderRadius: '12px' }}
          >
            {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
