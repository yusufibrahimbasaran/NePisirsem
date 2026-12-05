import { normalizeTurkishText } from './textUtils';

/**
 * "Domates (2 adet)" biçimindeki bir pazar listesi satırını temel ad ve miktar olarak ayrıştırır.
 */
function parseShoppingEntry(rawName = '') {
  const trimmed = String(rawName).trim();
  const match = trimmed.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (match) {
    return {
      baseName: match[1].trim(),
      amount: match[2].trim()
    };
  }
  return {
    baseName: trimmed,
    amount: ''
  };
}

/**
 * İki miktar ifadesi aynı birimi paylaşıyorsa sayısal olarak toplar (örn: "2 adet" + "3 adet" -> "5 adet").
 * Farklı birimlerdeyse birleştirir (örn: "2 adet + 1 kg").
 */
function combineAmounts(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (normalizeTurkishText(a) === normalizeTurkishText(b)) return a;

  const numUnitRe = /^(\d+(?:[.,]\d+)?)\s+(.+)$/;
  const mA = a.trim().match(numUnitRe);
  const mB = b.trim().match(numUnitRe);

  if (mA && mB && normalizeTurkishText(mA[2]) === normalizeTurkishText(mB[2])) {
    const sum = parseFloat(mA[1].replace(',', '.')) + parseFloat(mB[1].replace(',', '.'));
    const formatted = Number.isInteger(sum) ? String(sum) : sum.toFixed(1).replace(/\.0$/, '');
    return `${formatted} ${mA[2].trim()}`;
  }

  return `${a} + ${b}`;
}

/**
 * Yeni pazar listesi kalemlerini mevcut listeyle akıllıca birleştirir.
 * Tamamlanmamış aynı ürün varsa yeni satır açmak yerine miktarını günceller.
 *
 * @param {Array<{id: string, name: string, completed: boolean}>} existingList
 * @param {Array<{name: string}>} incomingItems
 * @returns {{ list: Array, addedCount: number, mergedCount: number }}
 */
export function mergeShoppingItems(existingList = [], incomingItems = []) {
  const nextList = existingList.map(item => ({ ...item }));
  let addedCount = 0;
  let mergedCount = 0;

  for (const incoming of incomingItems) {
    const parsedIncoming = parseShoppingEntry(incoming.name);
    if (!parsedIncoming.baseName) continue;

    const normIncomingBase = normalizeTurkishText(parsedIncoming.baseName);
    const existingIndex = nextList.findIndex(item => {
      if (item.completed) return false;
      const parsedExisting = parseShoppingEntry(item.name);
      return normalizeTurkishText(parsedExisting.baseName) === normIncomingBase;
    });

    if (existingIndex !== -1) {
      const parsedExisting = parseShoppingEntry(nextList[existingIndex].name);
      const combinedAmount = combineAmounts(parsedExisting.amount, parsedIncoming.amount);
      nextList[existingIndex] = {
        ...nextList[existingIndex],
        name: combinedAmount
          ? `${parsedExisting.baseName} (${combinedAmount})`
          : parsedExisting.baseName
      };
      mergedCount++;
    } else {
      nextList.unshift({
        id: 'shop-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        name: parsedIncoming.amount
          ? `${parsedIncoming.baseName} (${parsedIncoming.amount})`
          : parsedIncoming.baseName,
        completed: false
      });
      addedCount++;
    }
  }

  return { list: nextList, addedCount, mergedCount };
}
