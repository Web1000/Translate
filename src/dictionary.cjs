const HAN = /\p{Script=Han}/u;
const REFERENCE = /^(?:surname\b|variant of\b|old variant of\b|see\b|CL:)/i;
// Everyday reading of common characters that the ordering below gets wrong, such
// as 没 as "drowned" or 吧 as "bar". Keyed by simplified form; the traditional
// forms share the same entries. Other readings stay available in the popup.
const EVERYDAY = new Map(Object.entries({
  吧: 'ba5', 了: 'le5', 着: 'zhe5', 吗: 'ma5', 啊: 'a5', 呀: 'ya5', 嘛: 'ma5', 啦: 'la5', 么: 'me5',
  没: 'mei2', 长: 'chang2', 重: 'zhong4', 相: 'xiang1', 数: 'shu4', 南: 'nan2', 空: 'kong1', 卡: 'ka3',
  转: 'zhuan3', 处: 'chu4', 散: 'san4', 率: 'lu:4', 卷: 'juan3', 圈: 'quan1', 创: 'chuang4', 宁: 'ning2',
  骨: 'gu3', 舌: 'she2', 颈: 'jing3', 肚: 'du4', 症: 'zheng4', 衣: 'yi1', 雨: 'yu3', 丽: 'li4', 陆: 'lu4',
  摩: 'mo2', 炮: 'pao4', 屏: 'ping2', 喷: 'pen1', 荷: 'he2', 挑: 'tiao1', 铺: 'pu1', 缝: 'feng2', 钉: 'ding1',
  综: 'zong1', 笼: 'long2', 膏: 'gao1', 溜: 'liu1', 扎: 'zha1', 燕: 'yan4', 菲: 'fei1'
}));
function entryPriority(entry) {
  const everyday = EVERYDAY.get(entry.simplified) === entry.pinyin ? -10000 : 0;
  const glosses = entry.definitions.filter(definition => !REFERENCE.test(definition));
  // Dictionary ordering is not frequency ordering: surnames and variants can
  // precede ordinary words. This is a default, not contextual disambiguation.
  const marked = glosses.every(definition => /\b(?:archaic|obsolete|dialect)\b/i.test(definition));
  return everyday + (glosses.length ? 0 : 1000) + (marked ? 100 : 0) - Math.min(glosses.length, 50);
}
function parseDictionary(text) {
  const index = new Map();
  let maxLength = 1;
  let count = 0;
  const records = Array.isArray(text) ? text : text.split(/\r?\n/);
  for (const line of records) {
    let entry;
    if (typeof line === 'object' && line) {
      entry = { traditional: line.traditional, simplified: line.simplified, pinyin: line.pinyin, definitions: line.english };
    } else {
    const match = line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/$/);
    if (!match) continue;
      entry = { traditional: match[1], simplified: match[2], pinyin: match[3], definitions: match[4].split('/') };
    }
    count++;
    for (const word of new Set([entry.traditional, entry.simplified])) {
      maxLength = Math.max(maxLength, word.length);
      if (!index.has(word)) index.set(word, []);
      index.get(word).push(entry);
    }
  }
  for (const [word, entries] of index) {
    const merged = new Map();
    for (const entry of entries) {
      const key = JSON.stringify([entry.traditional, entry.simplified, entry.pinyin]);
      const previous = merged.get(key);
      if (previous) previous.definitions = [...new Set([...previous.definitions, ...entry.definitions])];
      else merged.set(key, { ...entry, definitions: [...new Set(entry.definitions)] });
    }
    index.set(word, [...merged.values()].sort((a, b) => entryPriority(a) - entryPriority(b)));
  }
  return { index, maxLength, count };
}
function lookup(dictionary, text) {
  if (typeof text !== 'string' || text.length > 10000) throw new Error('Enter at most 10,000 characters.');
  const tokens = [];
  for (let offset = 0; offset < text.length;) {
    let found;
    for (let size = Math.min(dictionary.maxLength, text.length - offset); size > 0; size--) {
      const word = text.slice(offset, offset + size);
      const entries = dictionary.index.get(word);
      if (entries && HAN.test(word)) { found = { word, entries }; break; }
    }
    if (found) { tokens.push(found); offset += found.word.length; }
    else {
      const char = String.fromCodePoint(text.codePointAt(offset));
      const last = tokens.at(-1);
      if (last && !last.entries.length) last.word += char;
      else tokens.push({ word: char, entries: [] });
      offset += char.length;
    }
  }
  return tokens;
}
module.exports = { parseDictionary, lookup, EVERYDAY };
