import React, { useState } from 'react';
import { 
  X, 
  LogIn, 
  UserPlus, 
  LogOut, 
  Heart, 
  ShoppingBag, 
  Refrigerator, 
  Eye, 
  EyeOff, 
  KeyRound, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Trash2,
  User
} from 'lucide-react';
import { 
  loginUser, 
  registerUser, 
  changePassword,
  deleteUserAccount,
  updateUserProfile,
  DEMO_USERS 
} from '../utils/authManager';

export default function AuthModal({ 
  currentUser, 
  onLogin, 
  onLogout, 
  onUpdateUser,
  onClose,
  pantryCount = 0,
  favoritesCount = 0,
  shoppingCount = 0,
  currentPantry = [],
  currentFavorites = [],
  currentShoppingList = [],
  currentCustomRecipes = []
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Ev Hanımı & Aile Şefi');
  const [showPassword, setShowPassword] = useState(false);
  const [importGuestData, setImportGuestData] = useState(true);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password Change State (When logged in)
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '👩‍🍳');
  const [editDietary, setEditDietary] = useState(currentUser?.dietary || []);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Login Submit Handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const result = await loginUser(email, password);
      if (result.success) {
        onLogin(result.user);
        onClose();
      } else {
        setError(result.error || 'Giriş yapılamadı.');
      }
    } catch {
      setError('Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  // Register Submit Handler
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password !== confirmPassword) {
      setError('Girdiğiniz şifreler eşleşmiyor. Lütfen kontrol ediniz.');
      return;
    }

    if (password.length < 6) {
      setError('Şifreniz en az 6 karakter olmalıdır.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerUser({
        name,
        email,
        password,
        role,
        pantry: importGuestData ? currentPantry : [],
        favorites: importGuestData ? currentFavorites : [],
        shoppingList: importGuestData ? currentShoppingList : [],
        customRecipes: importGuestData ? currentCustomRecipes : []
      });

      if (result.success) {
        onLogin(result.user);
        onClose();
      } else {
        setError(result.error || 'Kayıt oluşturulamadı.');
      }
    } catch {
      setError('Kayıt yapılırken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Demo Login Handler
  const handleQuickDemoLogin = async (demoEmail, demoPass = '123456') => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setIsLoading(true);

    try {
      const result = await loginUser(demoEmail, demoPass);
      if (result.success) {
        onLogin(result.user);
        onClose();
      } else {
        setError(result.error || 'Demo giriş yapılamadı.');
      }
    } catch {
      setError('Demo giriş başarısız oldu.');
    } finally {
      setIsLoading(false);
    }
  };

  // Change Password Submit Handler
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword !== confirmNewPassword) {
      setError('Yeni şifreler birbirini tutmuyor.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Yeni şifreniz en az 6 karakter olmalıdır.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await changePassword(currentUser.id, oldPassword, newPassword);
      if (result.success) {
        setSuccessMsg('Şifreniz başarıyla güncellendi!');
        setOldPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setIsChangingPassword(false);
      } else {
        setError(result.error || 'Şifre güncellenemedi.');
      }
    } catch {
      setError('İşlem sırasında beklenmeyen bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '520px', overflow: 'hidden' }}
      >
        {/* Header */}
        <div style={{
          position: 'relative',
          background: 'linear-gradient(135deg, var(--primary) 0%, #b91c1c 100%)',
          color: 'white',
          padding: '1.4rem 1.25rem',
          borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              border: '2px solid rgba(255,255,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              backdropFilter: 'blur(4px)'
            }}>
              {currentUser ? currentUser.avatar : (isRegister ? '✍️' : '🔐')}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.3px' }}>
                {currentUser 
                  ? currentUser.name 
                  : (isRegister ? 'Yeni Hesap Oluştur' : 'Kullanıcı Girişi')}
              </h2>
              <div style={{ fontSize: '0.785rem', opacity: 0.95, marginTop: '2px' }}>
                {currentUser 
                  ? currentUser.role 
                  : (isRegister 
                      ? 'Dolap malzemelerinizi ve favorilerinizi kaydedin' 
                      : 'Şifrenizle giriş yapın')}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Kapat"
            style={{
              background: 'rgba(0,0,0,0.25)',
              color: 'white',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: 'pointer',
              transition: 'background 0.2s ease'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Notification Messages */}
          {error && (
            <div style={{
              background: 'var(--danger-light)',
              color: 'var(--danger)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.825rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              border: '1px solid rgba(220, 38, 38, 0.2)'
            }}>
              <X size={16} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div style={{
              background: '#dcfce7',
              color: '#15803d',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.825rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              border: '1px solid #bbf7d0'
            }}>
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          {currentUser ? (
            /* ============================================================ */
            /* 1. LOGGED IN USER PROFILE VIEW                                */
            /* ============================================================ */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {/* User Stats Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem' }}>
                <div style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.75rem',
                  textAlign: 'center'
                }}>
                  <Refrigerator size={20} color="var(--primary)" style={{ margin: '0 auto 4px auto' }} />
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{pantryCount}</div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>Dolapta Malzeme</div>
                </div>

                <div style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.75rem',
                  textAlign: 'center'
                }}>
                  <Heart size={20} color="#dc2626" style={{ margin: '0 auto 4px auto' }} />
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{favoritesCount}</div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>Favori Tarif</div>
                </div>

                <div style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.75rem',
                  textAlign: 'center'
                }}>
                  <ShoppingBag size={20} color="var(--warning)" style={{ margin: '0 auto 4px auto' }} />
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{shoppingCount}</div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>Pazar İhtiyacı</div>
                </div>
              </div>

              {/* User Account Details */}
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1.5px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>E-Posta:</span>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{currentUser.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Profil Türü:</span>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary)' }}>{currentUser.role}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Güvenlik:</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <ShieldCheck size={14} /> Şifre Korumalı (SHA-256)
                  </span>
                </div>
              </div>

              {/* Edit Profile & Dietary Preferences Section */}
              <div style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem'
              }}>
                <div
                  onClick={() => {
                    if (!isEditingProfile) {
                      setEditName(currentUser.name || '');
                      setEditAvatar(currentUser.avatar || '👩‍🍳');
                      setEditDietary(currentUser.dietary || []);
                    }
                    setIsEditingProfile(prev => !prev);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    <User size={16} color="var(--primary)" />
                    <span>Profil & Diyet Tercihleri</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {isEditingProfile ? 'Kapat' : 'Düzenle'}
                  </span>
                </div>

                {isEditingProfile && (
                  <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {['👩‍🍳', '👨‍🍳', '🎓', '🥗', '🍲', '😋'].map(av => (
                        <button
                          key={av}
                          type="button"
                          onClick={() => setEditAvatar(av)}
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '12px',
                            fontSize: '1.25rem',
                            background: editAvatar === av ? 'var(--primary-light)' : 'var(--bg-tertiary)',
                            border: editAvatar === av ? '1.5px solid var(--primary)' : '1px solid var(--border-color)'
                          }}
                        >
                          {av}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      placeholder="Ad Soyad"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      style={{
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem'
                      }}
                    />

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                        Diyet & Hassasiyetler (Tarif detayında uyarır):
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {['Vejetaryen', 'Vegan', 'Glutensiz', 'Laktozsuz'].map(diet => {
                          const active = editDietary.includes(diet);
                          return (
                            <button
                              key={diet}
                              type="button"
                              onClick={() => setEditDietary(prev =>
                                active ? prev.filter(d => d !== diet) : [...prev, diet]
                              )}
                              style={{
                                padding: '0.35rem 0.7rem',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                background: active ? 'var(--primary-light)' : 'var(--bg-tertiary)',
                                border: active ? '1.5px solid var(--primary)' : '1px solid var(--border-color)',
                                color: active ? 'var(--primary)' : 'var(--text-secondary)'
                              }}
                            >
                              {diet}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '0.6rem', fontSize: '0.85rem', fontWeight: 700 }}
                      onClick={() => {
                        setError('');
                        const res = updateUserProfile(currentUser.id, {
                          name: editName,
                          avatar: editAvatar,
                          dietary: editDietary
                        });
                        if (res.success) {
                          if (onUpdateUser) onUpdateUser(res.user);
                          setIsEditingProfile(false);
                          setSuccessMsg('Profil bilgileriniz güncellendi.');
                        } else {
                          setError(res.error);
                        }
                      }}
                    >
                      Profili Kaydet
                    </button>
                  </div>
                )}
              </div>

              {/* Change Password Section */}
              <div style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem'
              }}>
                <div 
                  onClick={() => setIsChangingPassword(prev => !prev)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    <KeyRound size={16} color="var(--primary)" />
                    <span>Şifremi Değiştir</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {isChangingPassword ? 'Kapat' : 'Düzenle'}
                  </span>
                </div>

                {isChangingPassword && (
                  <form onSubmit={handleChangePasswordSubmit} style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <input
                      type="password"
                      placeholder="Mevcut Şifreniz"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                      style={{
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem'
                      }}
                    />
                    <input
                      type="password"
                      placeholder="Yeni Şifre (En az 6 karakter)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      style={{
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem'
                      }}
                    />
                    <input
                      type="password"
                      placeholder="Yeni Şifre (Tekrar)"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      required
                      style={{
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem'
                      }}
                    />
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary"
                      style={{ padding: '0.6rem', fontSize: '0.85rem', fontWeight: 700 }}
                    >
                      {isLoading ? 'Kaydediliyor...' : 'Yeni Şifreyi Kaydet'}
                    </button>
                  </form>
                )}
              </div>

              {/* Logout button */}
              <button
                className="btn btn-outline"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                style={{ 
                  color: 'var(--text-primary)',
                  padding: '0.75rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <LogOut size={16} />
                <span>Oturumu Kapat (Misafir Moduna Dön)</span>
              </button>

              {/* Delete Account (Store Compliance) */}
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  style={{
                    background: 'transparent',
                    color: 'var(--danger)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    padding: '0.35rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem',
                    opacity: 0.85
                  }}
                >
                  <Trash2 size={14} />
                  <span>Hesabımı Kalıcı Olarak Sil</span>
                </button>
              ) : (
                <div style={{
                  background: 'var(--danger-light)',
                  border: '1px solid rgba(220, 38, 38, 0.35)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--danger)' }}>
                    Hesabınız ve bu hesaba ait veriler kalıcı olarak silinecek. Emin misiniz?
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        const res = deleteUserAccount(currentUser.id);
                        if (res.success) {
                          onLogout();
                          onClose();
                        }
                      }}
                      style={{ flex: 1, background: 'var(--danger)', color: 'white', fontWeight: 700 }}
                    >
                      Evet, Sil
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setConfirmDelete(false)}
                      style={{ flex: 1, fontWeight: 700 }}
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ============================================================ */
            /* 2. GUEST / LOGIN / REGISTER VIEW                             */
            /* ============================================================ */
            <div>
              {/* Switch Login / Register Tabs */}
              <div style={{
                display: 'flex',
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-full)',
                padding: '0.3rem',
                marginBottom: '1.25rem',
                border: '1.5px solid var(--border-color)'
              }}>
                <button
                  type="button"
                  onClick={() => { setIsRegister(false); setError(''); setSuccessMsg(''); }}
                  style={{
                    flex: 1,
                    padding: '0.55rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.875rem',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    background: !isRegister ? 'var(--primary)' : 'transparent',
                    color: !isRegister ? 'white' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <LogIn size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={() => { setIsRegister(true); setError(''); setSuccessMsg(''); }}
                  style={{
                    flex: 1,
                    padding: '0.55rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.875rem',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    background: isRegister ? 'var(--primary)' : 'transparent',
                    color: isRegister ? 'white' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <UserPlus size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  Yeni Hesap Aç
                </button>
              </div>

              {/* Login / Register Form */}
              <form onSubmit={isRegister ? handleRegisterSubmit : handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {isRegister && (
                  <div>
                    <label style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                      Adınız ve Soyadınız:
                    </label>
                    <input
                      type="text"
                      placeholder="Örn: Ayşe Hanım"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-tertiary)',
                        border: '1.5px solid var(--border-color)',
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                )}

                {isRegister && (
                  <div>
                    <label style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                      Profil / Mutfak Tipi:
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-tertiary)',
                        border: '1.5px solid var(--border-color)',
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <option value="Ev Hanımı & Aile Şefi">👩‍🍳 Ev Hanımı & Aile Şefi</option>
                      <option value="Üniversite Öğrencisi">🎓 Üniversite Öğrencisi (Pratik & Bütçe)</option>
                      <option value="Çalışan / Hızlı Yemek">⚡ Çalışan / Hızlı & Pratik</option>
                      <option value="Genel Mutfak Meraklısı">🥘 Mutfak Meraklısı</option>
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                    E-Posta Adresi:
                  </label>
                  <input
                    type="email"
                    placeholder="ornek@mail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-tertiary)',
                      border: '1.5px solid var(--border-color)',
                      fontSize: '0.9rem',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                    Şifre {isRegister && <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>(en az 6 karakter)</span>}:
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem 2.5rem 0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-tertiary)',
                        border: '1.5px solid var(--border-color)',
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '4px'
                      }}
                      title={showPassword ? 'Şifreyi Gizle' : 'Şifreyi Göster'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {isRegister && (
                  <div>
                    <label style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                      Şifre Tekrarı:
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-tertiary)',
                        border: '1.5px solid var(--border-color)',
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                )}

                {isRegister && currentPantry.length > 0 && (
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    userSelect: 'none',
                    marginTop: '0.2rem'
                  }}>
                    <input
                      type="checkbox"
                      checked={importGuestData}
                      onChange={(e) => setImportGuestData(e.target.checked)}
                      style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                    />
                    <span>Şu anki dolap seçimlerimi ({currentPantry.length} malzeme) hesabıma aktar</span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    marginTop: '0.4rem',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {isLoading ? (
                    <span>İşlem yapılıyor...</span>
                  ) : isRegister ? (
                    <>
                      <UserPlus size={18} />
                      <span>Hesabı Oluştur ve Giriş Yap</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={18} />
                      <span>Giriş Yap</span>
                    </>
                  )}
                </button>
              </form>

              {/* Quick Demo Login Option */}
              <div style={{
                marginTop: '1.25rem',
                paddingTop: '1rem',
                borderTop: '1px dashed var(--border-color)'
              }}>
                <div style={{
                  fontSize: '0.785rem',
                  fontWeight: 800,
                  color: 'var(--text-secondary)',
                  marginBottom: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}>
                  <Sparkles size={14} color="var(--primary)" />
                  <span>Test İçin Hızlı Demo Giriş (Şifre: 123456):</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  {DEMO_USERS.map(demo => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => handleQuickDemoLogin(demo.email, '123456')}
                      disabled={isLoading}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-tertiary)',
                        border: '1.5px solid var(--border-color)',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                    >
                      <span style={{ fontSize: '1.35rem' }}>{demo.avatar}</span>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.825rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                          {demo.name}
                        </div>
                        <div style={{ fontSize: '0.685rem', color: 'var(--text-muted)' }}>
                          Şifre: 123456
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest mode notice & close */}
              <div style={{
                marginTop: '1rem',
                textAlign: 'center'
              }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Hesap açmadan Misafir olarak devam et
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
