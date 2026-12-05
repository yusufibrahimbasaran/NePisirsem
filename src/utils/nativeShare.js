import { Share } from '@capacitor/share';
import { isNativePlatform } from './platform';

/**
 * Native mobil paylaşım menüsünü (@capacitor/share) veya tarayıcı Web Share / Pano yedeğini kullanır.
 * @returns {Promise<'shared' | 'copied' | 'cancelled'>}
 */
export async function shareText({ title, text }) {
  if (isNativePlatform()) {
    try {
      await Share.share({
        title,
        text,
        dialogTitle: title
      });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch {
      // Kullanıcı iptal etti veya desteklenmiyor, panoya kopyalamayı dene
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'cancelled';
    }
  }

  return 'cancelled';
}
