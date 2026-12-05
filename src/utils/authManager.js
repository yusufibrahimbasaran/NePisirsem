/**
 * Ne Pişirsem? - Şifreli Kullanıcı Girişi, Kayıt & Misafir Modu Yöneticisi
 * 
 * Özellikler:
 * 1. Default Hesapsız (Misafir Modu): Ziyaretçiler başlangıçta oturumsuz başlar;
 *    dolap ve tarifleri serbestçe kullanabilir.
 * 2. Şifreli Kayıt & Giriş: Web Crypto API (SHA-256) ile güvenli şifre hash'leme,
 *    kayıt olma, şifre doğrulama ve şifre değiştirme.
 * 3. Çoklu Profil İzolasyonu: Her kullanıcının dolap malzemeleri, favorileri,
 *    özel tarifleri ve alışveriş listesi kendi hesabında izole saklanır.
 * 4. Hızlı Demo Hesapları: Test için Ayşe Hanım ve Mert Öğrenci (Şifre: 123456).
 */

import { getStorageItem, setStorageItem, removeStorageItem } from './storage';

// SHA-256 hash of "123456" for demo user accounts
export const DEMO_PASSWORD_HASH = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

export const DEMO_USERS = [
  {
    id: 'user-ayse',
    name: 'Ayşe Hanım',
    email: 'ayse@evmutfagi.com',
    passwordHash: DEMO_PASSWORD_HASH,
    avatar: '👩‍🍳',
    role: 'Ev Hanımı & Aile Şefi',
    householdSize: 4,
    dietary: ['Geleneksel'],
    pantry: [
      'sogan', 'sarimsak', 'domates', 'biber_yesil', 'patates', 'kiyma',
      'pirinc', 'bulgur', 'kirmizi_mercimek', 'domates_salcasi', 'biber_salcasi',
      'tereyagi', 'zeytinyagi', 'tuz', 'karabiber', 'pul_biber', 'nane', 'kimyon', 'yogurt', 'yumurta'
    ],
    favorites: ['karniyarik', 'mercimek_corbasi', 'firinda_kofte_patates'],
    shoppingList: [
      { id: 'ayse-1', name: '2 kg Un', completed: false },
      { id: 'ayse-2', name: 'Zeytinyağı (1 Lt)', completed: true }
    ],
    customRecipes: []
  },
  {
    id: 'user-mert',
    name: 'Mert (Öğrenci)',
    email: 'mert@universite.edu.tr',
    passwordHash: DEMO_PASSWORD_HASH,
    avatar: '🎓',
    role: 'Üniversite Öğrencisi',
    householdSize: 1,
    dietary: ['Pratik', 'Bütçe Dostu'],
    pantry: [
      'yumurta', 'makarna', 'sogan', 'sarimsak', 'domates_salcasi',
      'aycicek_yagi', 'patates', 'kasar_peyniri', 'tuz', 'karabiber', 'ekmek'
    ],
    favorites: ['menemen', 'kiymali_makarna', 'patatesli_yumurta'],
    shoppingList: [
      { id: 'mert-1', name: '1 Koli Yumurta (30lu)', completed: false },
      { id: 'mert-2', name: '2 Paket Makarna', completed: false }
    ],
    customRecipes: []
  }
];

/**
 * Verilen şifreyi Web Crypto API (SHA-256) kullanarak güvenle hash'ler.
 * Tarayıcı veya test (Node) ortamında çalışır.
 * 
 * @param {string} password 
 * @returns {Promise<string>} 64 karakterli hex hash dizisi
 */
export async function hashPassword(password) {
  if (!password) return '';
  const trimmed = String(password);

  try {
    const cryptoObj = 
      (typeof window !== 'undefined' && window.crypto) || 
      (typeof globalThis !== 'undefined' && globalThis.crypto);

    if (cryptoObj && cryptoObj.subtle) {
      const msgBuffer = new TextEncoder().encode(trimmed);
      const hashBuffer = await cryptoObj.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Subtle digest başarısız olursa alttaki fallback'e geç
  }

  // FNV-1a tabanlı deterministik yedek hash motoru
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 16777619);
    h2 = Math.imul(h2 ^ code, 1099511628211);
  }
  return 'fb_' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}

/**
 * Kayıtlı kullanıcıların listesini döndürür.
 * Demo kullanıcıların şifre hash'lerini de garanti eder.
 * 
 * @returns {Array<object>}
 */
export function getStoredUsers() {
  const users = getStorageItem('np_all_users', null);
  if (users && Array.isArray(users) && users.length > 0) {
    // Eski demo kayıtlarında passwordHash eksikse tamamla
    let changed = false;
    const sanitized = users.map(u => {
      if (!u.passwordHash && (u.id === 'user-ayse' || u.id === 'user-mert')) {
        changed = true;
        return { ...u, passwordHash: DEMO_PASSWORD_HASH };
      }
      return u;
    });
    if (changed) {
      setStorageItem('np_all_users', sanitized);
    }
    return sanitized;
  }

  // Başlangıçta demo kullanıcıları kaydet
  setStorageItem('np_all_users', DEMO_USERS);
  return DEMO_USERS;
}

/**
 * Kullanıcı listesini kaydeder.
 * 
 * @param {Array<object>} users 
 */
export function saveStoredUsers(users) {
  setStorageItem('np_all_users', users);
}

/**
 * Aktif oturum açmış kullanıcıyı döndürür.
 * ⚠️ DEFAULT HESAPSIZDIR: Kullanıcı açıkça şifreyle giriş yapmadıysa (isAuthenticated !== true)
 * kesinlikle otomatik hesap atanmaz ve NULL döner (Misafir Modu).
 * 
 * @returns {object|null}
 */
export function getCurrentUser() {
  const user = getStorageItem('np_active_user', null);
  if (user && user.isAuthenticated === true) {
    return user;
  }
  return null;
}

/**
 * Aktif oturumdaki kullanıcıyı belirler veya oturumu kapatır.
 * 
 * @param {object|null} user 
 */
export function setCurrentUser(user) {
  if (user) {
    const authenticatedUser = {
      ...user,
      isAuthenticated: true
    };
    setStorageItem('np_active_user', authenticatedUser);
  } else {
    removeStorageItem('np_active_user');
  }
}

/**
 * E-posta ve şifre ile güvenli kullanıcı girişi.
 * 
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export async function loginUser(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanEmail || !cleanPass) {
    return { success: false, error: 'Lütfen e-posta adresinizi ve şifrenizi giriniz.' };
  }

  const users = getStoredUsers();
  const foundUser = users.find(u => u.email.toLowerCase() === cleanEmail);

  if (!foundUser) {
    return { success: false, error: 'Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.' };
  }

  const hashedInput = await hashPassword(cleanPass);
  
  // Şifre kontrolü: hash eşleşmesi veya geriye dönük demo uyumu
  const isMatch = foundUser.passwordHash 
    ? foundUser.passwordHash === hashedInput 
    : cleanPass === '123456';

  if (!isMatch) {
    return { success: false, error: 'Girdiğiniz şifre hatalı. Lütfen kontrol ediniz.' };
  }

  const authenticatedUser = {
    ...foundUser,
    passwordHash: foundUser.passwordHash || hashedInput,
    isAuthenticated: true,
    lastLoginAt: Date.now()
  };

  setCurrentUser(authenticatedUser);

  // Güncellenmiş kullanıcıyı ana listeye de yansıt
  const updatedUsers = users.map(u => u.id === foundUser.id ? authenticatedUser : u);
  saveStoredUsers(updatedUsers);

  return { success: true, user: authenticatedUser };
}

/**
 * Yeni kullanıcı kaydı oluşturur ve oturumunu başlatır.
 * 
 * @param {object} params
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export async function registerUser({
  name,
  email,
  password,
  role = 'Ev Hanımı & Aile Şefi',
  avatar,
  householdSize = 4,
  dietary = ['Genel'],
  pantry = [],
  favorites = [],
  shoppingList = [],
  customRecipes = []
}) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanName || !cleanEmail || !cleanPass) {
    return { success: false, error: 'Lütfen tüm zorunlu alanları doldurunuz.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return { success: false, error: 'Lütfen geçerli bir e-posta adresi giriniz.' };
  }

  if (cleanPass.length < 6) {
    return { success: false, error: 'Şifreniz en az 6 karakterden oluşmalıdır.' };
  }

  const users = getStoredUsers();
  const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { success: false, error: 'Bu e-posta adresi zaten kullanımda. Giriş yapmayı deneyin.' };
  }

  const passwordHash = await hashPassword(cleanPass);

  const selectedAvatar = avatar || (
    role.includes('Öğrenci') ? '🎓' :
    role.includes('Çalışan') ? '⚡' :
    role.includes('Meraklısı') ? '🥘' : '👩‍🍳'
  );

  const newUser = {
    id: 'user-' + Date.now(),
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    avatar: selectedAvatar,
    role,
    householdSize: role.includes('Öğrenci') ? 1 : householdSize,
    dietary,
    pantry: Array.isArray(pantry) ? pantry : [],
    favorites: Array.isArray(favorites) ? favorites : [],
    shoppingList: Array.isArray(shoppingList) ? shoppingList : [],
    customRecipes: Array.isArray(customRecipes) ? customRecipes : [],
    createdAt: Date.now(),
    isAuthenticated: true
  };

  const updatedUsers = [...users, newUser];
  saveStoredUsers(updatedUsers);
  setCurrentUser(newUser);

  return { success: true, user: newUser };
}

/**
 * Oturumu kapatır ve uygulamayı Hesapsız (Misafir) moda döndürür.
 */
export function logoutUser() {
  setCurrentUser(null);
}

/**
 * Kullanıcının mevcut şifresini doğrular ve yenisiyle değiştirir.
 * 
 * @param {string} userId 
 * @param {string} oldPassword 
 * @param {string} newPassword 
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function changePassword(userId, oldPassword, newPassword) {
  const cleanOld = (oldPassword || '').trim();
  const cleanNew = (newPassword || '').trim();

  if (!cleanOld || !cleanNew) {
    return { success: false, error: 'Mevcut ve yeni şifrenizi giriniz.' };
  }

  if (cleanNew.length < 6) {
    return { success: false, error: 'Yeni şifreniz en az 6 karakter olmalıdır.' };
  }

  const users = getStoredUsers();
  const user = users.find(u => u.id === userId);
  if (!user) {
    return { success: false, error: 'Kullanıcı bulunamadı.' };
  }

  const oldHash = await hashPassword(cleanOld);
  if (user.passwordHash && user.passwordHash !== oldHash) {
    return { success: false, error: 'Mevcut şifreniz hatalı.' };
  }

  const newHash = await hashPassword(cleanNew);
  const updatedUser = {
    ...user,
    passwordHash: newHash
  };

  const updatedUsers = users.map(u => u.id === userId ? updatedUser : u);
  saveStoredUsers(updatedUsers);

  // Aktif oturum da bu kullanıcıysa güncelle
  const current = getCurrentUser();
  if (current && current.id === userId) {
    setCurrentUser(updatedUser);
  }

  return { success: true };
}

/**
 * Kullanıcı hesabını kalıcı olarak siler ve oturumu misafir moda döndürür.
 *
 * @param {string} userId
 * @returns {{ success: boolean, error?: string }}
 */
export function deleteUserAccount(userId) {
  if (!userId) {
    return { success: false, error: 'Geçersiz kullanıcı kimliği.' };
  }

  const users = getStoredUsers();
  const exists = users.some(u => u.id === userId);
  if (!exists) {
    return { success: false, error: 'Silinecek hesap bulunamadı.' };
  }

  const remaining = users.filter(u => u.id !== userId);
  saveStoredUsers(remaining);

  const current = getCurrentUser();
  if (current && current.id === userId) {
    setCurrentUser(null);
  }

  return { success: true };
}

/**
 * Kullanıcının profil bilgilerini (ad, rol, diyet tercihleri, avatar) günceller.
 *
 * @param {string} userId
 * @param {{ name?: string, role?: string, avatar?: string, dietary?: string[] }} updates
 * @returns {{ success: boolean, user?: object, error?: string }}
 */
export function updateUserProfile(userId, updates = {}) {
  if (!userId) {
    return { success: false, error: 'Geçersiz kullanıcı kimliği.' };
  }

  const users = getStoredUsers();
  const target = users.find(u => u.id === userId);
  if (!target) {
    return { success: false, error: 'Kullanıcı bulunamadı.' };
  }

  const cleanName = updates.name !== undefined ? updates.name.trim() : target.name;
  if (!cleanName) {
    return { success: false, error: 'Ad Soyad boş bırakılamaz.' };
  }

  const updatedUser = {
    ...target,
    name: cleanName,
    role: updates.role !== undefined ? updates.role : target.role,
    avatar: updates.avatar !== undefined ? updates.avatar : target.avatar,
    dietary: Array.isArray(updates.dietary) ? updates.dietary : (target.dietary || [])
  };

  saveStoredUsers(users.map(u => u.id === userId ? updatedUser : u));

  const current = getCurrentUser();
  if (current && current.id === userId) {
    setCurrentUser(updatedUser);
  }

  return { success: true, user: updatedUser };
}
