/**
 * Generated artwork (no external images are needed, so the demo works offline
 * and inside sandboxed viewers). Replace with real uploads/CDN URLs later.
 */
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
const svg = (s) => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);

const PALETTES = [
  ['#2563EB', '#60A5FA'], ['#7C3AED', '#C084FC'], ['#DB2777', '#F9A8D4'], ['#0891B2', '#67E8F9'],
  ['#EA580C', '#FDBA74'], ['#059669', '#6EE7B7'], ['#DC2626', '#FCA5A5'], ['#CA8A04', '#FDE68A'],
];
const SKIN = ['#F1C7A5', '#D9A37E', '#B9805A', '#8D5A3B', '#E8B896'];
const HAIR = ['#1F1A17', '#3B2A20', '#5A3A22', '#0F172A', '#7C2D12'];

export function avatar(seed) {
  const h = hash(seed);
  const [a, b] = PALETTES[h % PALETTES.length];
  const skin = SKIN[(h >> 3) % SKIN.length];
  const hair = HAIR[(h >> 5) % HAIR.length];
  const shirt = PALETTES[(h >> 7) % PALETTES.length][0];
  const long = (h >> 9) % 3 === 0;
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="96" height="96" fill="url(#g)"/>
<circle cx="78" cy="16" r="26" fill="#fff" opacity=".12"/>
${long ? `<path d="M26 46c0-20 10-30 22-30s22 10 22 30v22H26z" fill="${hair}"/>` : ''}
<path d="M14 96c2-18 16-28 34-28s32 10 34 28z" fill="${shirt}"/>
<path d="M14 96c2-18 16-28 34-28s32 10 34 28z" fill="#000" opacity=".18"/>
<rect x="41" y="56" width="14" height="14" rx="6" fill="${skin}"/>
<ellipse cx="48" cy="43" rx="16" ry="18" fill="${skin}"/>
<path d="M31 40c0-12 8-19 17-19s17 7 17 19c-4-6-10-9-17-9s-13 3-17 9z" fill="${hair}"/>
<ellipse cx="42" cy="45" rx="1.8" ry="2.2" fill="#1f2937"/><ellipse cx="54" cy="45" rx="1.8" ry="2.2" fill="#1f2937"/>
<path d="M43 52q5 4 10 0" stroke="#7f1d1d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</svg>`);
}

const MOTIFS = {
  Gaming: `<rect x="96" y="70" width="128" height="62" rx="31" fill="#fff" opacity=".92"/><rect x="118" y="94" width="24" height="8" rx="2" fill="#0f172a"/><rect x="126" y="86" width="8" height="24" rx="2" fill="#0f172a"/><circle cx="190" cy="92" r="6" fill="#0f172a"/><circle cx="204" cy="104" r="6" fill="#0f172a"/>`,
  Comedy: `<circle cx="160" cy="98" r="42" fill="#fff" opacity=".92"/><path d="M138 104q22 26 44 0z" fill="#0f172a"/><circle cx="146" cy="88" r="5" fill="#0f172a"/><circle cx="174" cy="88" r="5" fill="#0f172a"/>`,
  Podcast: `<rect x="140" y="52" width="40" height="66" rx="20" fill="#fff" opacity=".92"/><path d="M126 100a34 34 0 0 0 68 0" stroke="#fff" stroke-width="7" fill="none" opacity=".92"/><rect x="156" y="132" width="8" height="18" fill="#fff" opacity=".92"/>`,
  Music: `<path d="M150 58l50-12v62" stroke="#fff" stroke-width="9" fill="none" opacity=".92"/><path d="M150 58v66" stroke="#fff" stroke-width="9" opacity=".92"/><ellipse cx="140" cy="126" rx="16" ry="12" fill="#fff" opacity=".92"/><ellipse cx="190" cy="110" rx="16" ry="12" fill="#fff" opacity=".92"/>`,
  Entertainment: `<path d="M160 50l13 27 30 4-22 21 5 30-26-14-26 14 5-30-22-21 30-4z" fill="#fff" opacity=".92"/>`,
  Lifestyle: `<circle cx="160" cy="96" r="38" fill="#fff" opacity=".92"/><circle cx="160" cy="96" r="22" fill="none" stroke="#0f172a" stroke-width="6"/><rect x="146" y="50" width="28" height="12" rx="4" fill="#fff" opacity=".92"/>`,
  Other: `<path d="M140 64l50 32-50 32z" fill="#fff" opacity=".92"/>`,
};

export function thumb(seed, category = 'Other') {
  const h = hash(seed);
  const [a, b] = PALETTES[h % PALETTES.length];
  const tilt = (h % 40) - 20;
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#111827"/></linearGradient>
<radialGradient id="r" cx=".75" cy=".2" r=".7"><stop offset="0" stop-color="${b}" stop-opacity=".75"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient></defs>
<rect width="320" height="180" fill="url(#t)"/><rect width="320" height="180" fill="url(#r)"/>
<g transform="rotate(${tilt} 160 90)" opacity=".18"><rect x="-40" y="120" width="420" height="22" fill="#fff"/><rect x="-40" y="150" width="420" height="8" fill="#fff"/></g>
<ellipse cx="160" cy="150" rx="70" ry="8" fill="#000" opacity=".25"/>
${MOTIFS[category] || MOTIFS.Other}
</svg>`);
}

/** Try to grab a real frame from an uploaded video file; falls back to null. */
export function videoFrame(file) {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const v = document.createElement('video');
      v.muted = true; v.preload = 'metadata'; v.src = url;
      const done = (x) => { resolve(x); };
      const t = setTimeout(() => done(null), 4000);
      v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
      v.onseeked = () => {
        try {
          const c = document.createElement('canvas'); c.width = 320; c.height = 180;
          const ctx = c.getContext('2d'); ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, 320, 180);
          const r = Math.min(320 / v.videoWidth, 180 / v.videoHeight);
          const w = v.videoWidth * r, hh = v.videoHeight * r;
          ctx.drawImage(v, (320 - w) / 2, (180 - hh) / 2, w, hh);
          clearTimeout(t); done({ frame: c.toDataURL('image/jpeg', 0.7), duration: v.duration, url });
        } catch { clearTimeout(t); done(null); }
      };
      v.onerror = () => { clearTimeout(t); done(null); };
    } catch { resolve(null); }
  });
}
