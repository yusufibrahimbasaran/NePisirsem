import { describe, it, expect, beforeEach } from 'vitest';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  changePassword,
  deleteUserAccount,
  updateUserProfile,
  hashPassword,
  DEMO_PASSWORD_HASH
} from '../authManager';

let store = {};
const mockLocalStorage = {
  getItem: (key) => (key in store ? store[key] : null),
  setItem: (key, value) => { store[key] = String(value); },
  removeItem: (key) => { delete store[key]; },
  clear: () => { store = {}; }
};

describe('authManager (Şifreli Kimlik Doğrulama & Misafir Modu)', () => {
  beforeEach(() => {
    store = {};
    globalThis.window = { 
      localStorage: mockLocalStorage,
      crypto: globalThis.crypto 
    };
    globalThis.localStorage = mockLocalStorage;
  });

  it('1. Varsayılan olarak hesapsız (Misafir Modu) başlamalıdır (getCurrentUser null döner)', () => {
    const user = getCurrentUser();
    expect(user).toBeNull();
  });

  it('2. hashPassword fonksiyonu güvenli ve tutarlı SHA-256 hash üretmelidir', async () => {
    const hash = await hashPassword('123456');
    expect(hash).toBe(DEMO_PASSWORD_HASH);
    expect(hash).toHaveLength(64);
  });

  it('3. Demo kullanıcı (Ayşe Hanım) şifre "123456" ile başarıyla giriş yapabilmelidir', async () => {
    const result = await loginUser('ayse@evmutfagi.com', '123456');
    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user.name).toBe('Ayşe Hanım');
    expect(result.user.isAuthenticated).toBe(true);

    // Giriş sonrası aktif kullanıcı da güncellenmeli
    const active = getCurrentUser();
    expect(active).not.toBeNull();
    expect(active.id).toBe('user-ayse');
  });

  it('4. Yanlış şifre girildiğinde giriş engellenmeli ve hata dönmelidir', async () => {
    const result = await loginUser('ayse@evmutfagi.com', 'yanlis-sifre');
    expect(result.success).toBe(false);
    expect(result.error).toContain('şifre hatalı');

    // Aktif kullanıcı hala null kalmalıdır
    expect(getCurrentUser()).toBeNull();
  });

  it('5. Kayıtlı olmayan e-posta ile giriş yapılmaya çalışıldığında hata vermelidir', async () => {
    const result = await loginUser('olmayan@mail.com', '123456');
    expect(result.success).toBe(false);
    expect(result.error).toContain('hesap bulunamadı');
  });

  it('6. Yeni kullanıcı şifresiyle başarıyla kayıt olabilmeli ve oturum açılmalıdır', async () => {
    const registerResult = await registerUser({
      name: 'Kemal Bey',
      email: 'kemal@test.com',
      password: 'gizliSifrem123',
      role: 'Çalışan / Hızlı Yemek',
      pantry: ['yumurta', 'ekmek']
    });

    expect(registerResult.success).toBe(true);
    expect(registerResult.user.name).toBe('Kemal Bey');
    expect(registerResult.user.passwordHash).not.toBe('gizliSifrem123'); // Şifre düz metin saklanmamalı
    expect(registerResult.user.isAuthenticated).toBe(true);

    // Kayıt olan kullanıcıyla hemen ardından şifresiyle giriş yapılabilmeli
    logoutUser();
    expect(getCurrentUser()).toBeNull();

    const loginResult = await loginUser('kemal@test.com', 'gizliSifrem123');
    expect(loginResult.success).toBe(true);
    expect(loginResult.user.id).toBe(registerResult.user.id);
  });

  it('7. Kısa şifre veya mükerrer e-posta ile kayıt engellenmelidir', async () => {
    const shortPass = await registerUser({
      name: 'Ali',
      email: 'ali@test.com',
      password: '123'
    });
    expect(shortPass.success).toBe(false);
    expect(shortPass.error).toContain('en az 6');

    // Ayşe'nin e-postasıyla tekrar kayıt olma denemesi
    const duplicate = await registerUser({
      name: 'Başka Ayşe',
      email: 'ayse@evmutfagi.com',
      password: 'yenisifre123'
    });
    expect(duplicate.success).toBe(false);
    expect(duplicate.error).toContain('zaten kullanımda');
  });

  it('8. Kullanıcı şifresini değiştirebilmelidir', async () => {
    const registerResult = await registerUser({
      name: 'Zeynep',
      email: 'zeynep@test.com',
      password: 'eskiSifre123'
    });

    // Yanlış eski şifreyle deneme
    const failChange = await changePassword(registerResult.user.id, 'yanlisEski', 'yeniSifre123');
    expect(failChange.success).toBe(false);
    expect(failChange.error).toContain('Mevcut şifreniz hatalı');

    // Doğru eski şifreyle değiştirme
    const successChange = await changePassword(registerResult.user.id, 'eskiSifre123', 'yeniSifre123');
    expect(successChange.success).toBe(true);

    // Yeni şifreyle giriş testi
    logoutUser();
    const loginNew = await loginUser('zeynep@test.com', 'yeniSifre123');
    expect(loginNew.success).toBe(true);
  });

  it('9. logoutUser çağrıldığında oturum kapanmalı ve misafir moda dönülmelidir', async () => {
    await loginUser('ayse@evmutfagi.com', '123456');
    expect(getCurrentUser()).not.toBeNull();

    logoutUser();
    expect(getCurrentUser()).toBeNull();
  });

  it('10. deleteUserAccount hesabı silmeli ve misafir moda dönmelidir', async () => {
    const reg = await registerUser({
      name: 'Silinecek Kullanıcı',
      email: 'sil@test.com',
      password: 'password123'
    });
    expect(reg.success).toBe(true);
    expect(getCurrentUser()?.id).toBe(reg.user.id);

    const del = deleteUserAccount(reg.user.id);
    expect(del.success).toBe(true);
    expect(getCurrentUser()).toBeNull();

    const retryLogin = await loginUser('sil@test.com', 'password123');
    expect(retryLogin.success).toBe(false);
  });

  it('11. updateUserProfile ad, rol ve diyet tercihlerini güncellemeli', async () => {
    const login = await loginUser('ayse@evmutfagi.com', '123456');
    expect(login.success).toBe(true);

    const res = updateUserProfile(login.user.id, {
      name: 'Ayşe Şef',
      dietary: ['Vejetaryen', 'Glutensiz']
    });
    expect(res.success).toBe(true);
    expect(res.user.name).toBe('Ayşe Şef');
    expect(res.user.dietary).toEqual(['Vejetaryen', 'Glutensiz']);
    expect(getCurrentUser()?.name).toBe('Ayşe Şef');
  });
});
