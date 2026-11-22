// Converts Unicode Sinhala into the keyboard layout used by the legacy
// "FM"-style fonts (Nimsara, Sara Seth). Those fonts have no Unicode Sinhala
// glyphs; each ASCII key draws a Sinhala letter or vowel sign instead.
// Covers common letters and signs; anything unmapped passes through unchanged.
const CONS = {
  'ක': 'l', 'ඛ': 'L', 'ග': '.', 'ඝ': '>', 'ඞ': 'X', 'ච': 'p', 'ඡ': 'P', 'ජ': 'c', 'ඣ': 'C',
  'ඤ': '[', 'ඥ': '{', 'ට': 'g', 'ඨ': 'G', 'ඩ': 'v', 'ඪ': 'V', 'ණ': 'K', 'ඬ': '~', 'ත': ';',
  'ථ': ':', 'ද': 'o', 'ධ': 'O', 'න': 'k', 'ඳ': '|', 'ප': 'm', 'ඵ': 'M', 'බ': 'n', 'භ': 'N',
  'ම': 'u', 'ඹ': 'U', 'ය': 'h', 'ර': 'r', 'ල': ',', 'ව': 'j', 'ශ': 'Y', 'ෂ': 'I', 'ස': 'i',
  'හ': 'y', 'ළ': '<', 'ෆ': '`',
};
const VOWELS = {
  'අ': 'w', 'ආ': 'wd', 'ඇ': 'we', 'ඈ': 'wE', 'ඉ': 'b', 'ඊ': 'B', 'උ': 'W', 'ඌ': 'WW',
};
const POST = {
  'ා': 'd', 'ැ': 'e', 'ෑ': 'E', 'ි': 's', 'ී': 'S', 'ු': 'q', 'ූ': 'Q', 'ෘ': 'D',
  '්': 'a', 'ං': 'x', 'ඃ': '#',
};
// Vowel signs written before the consonant: [before, after]
const PRE = {
  'ෙ': ['f', ''], 'ේ': ['f', 'a'], 'ෛ': ['ff', ''], 'ො': ['f', 'd'], 'ෝ': ['f', 'da'],
};
const ZWJ = '‍';

export function toLegacy(text) {
  const s = [...text];
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (CONS[ch]) {
      let body = CONS[ch];
      let j = i + 1;
      // consonant + al-lakuna + ZWJ + ර/ය => rakaransaya / yansaya
      while (s[j] === '්' && s[j + 1] === ZWJ && (s[j + 2] === 'ර' || s[j + 2] === 'ය')) {
        body += s[j + 2] === 'ර' ? 'R' : 'H';
        j += 3;
      }
      let before = '';
      let after = '';
      while (j < s.length && (PRE[s[j]] || POST[s[j]])) {
        if (PRE[s[j]]) { before = PRE[s[j]][0]; after += PRE[s[j]][1]; }
        else after += POST[s[j]];
        j++;
      }
      out += before + body + after;
      // ේ / ෝ end in a tall hook that touches the next letter's curl: add a tiny gap marker
      if (before && /a$/.test(after) && j < s.length) out += ' ';
      i = j - 1;
    } else if (VOWELS[ch]) {
      out += VOWELS[ch];
    } else if (ch === ZWJ) {
      // dropped
    } else {
      out += ch;
    }
  }
  return out;
}
