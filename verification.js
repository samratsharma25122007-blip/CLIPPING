/**
 * SIMULATED automated clip verification. Nothing here inspects real video.
 * Each check names the technology a production build would use.
 */
export const CHECKS = [
  { key: 'format', label: 'Duration and resolution', tech: 'FFmpeg' },
  { key: 'duplicate', label: 'Duplicate clip detection', tech: 'Perceptual hashing' },
  { key: 'subtitles', label: 'Required subtitles', tech: 'OCR' },
  { key: 'logo', label: 'Required logo / watermark', tech: 'Image recognition' },
  { key: 'language', label: 'Prohibited language', tech: 'AI moderation' },
  { key: 'spec', label: 'Campaign specifications', tech: 'AI video analysis' },
];

const DETAILS = {
  format: { pass: (s) => `${s.duration || '30–45s'} · ${s.aspect || '9:16'} · ${s.resolution || '1080p'} matches spec`, warn: () => 'Clip is 4s longer than preferred duration', fail: () => 'Aspect ratio 16:9 does not match required 9:16' },
  duplicate: { pass: () => 'No near-duplicate found among 1,284 campaign clips', warn: () => 'Similar to an existing clip (82% match) – needs a human look', fail: () => 'Duplicate of an existing submission (97% match)' },
  subtitles: { pass: (s) => (s.subtitles ? 'Subtitles detected on 96% of speech frames' : 'Not required by campaign'), warn: () => 'Subtitles found but smaller than specified', fail: () => 'Required subtitles not detected' },
  logo: { pass: (s) => (s.logo ? `Logo "${s.logo}" detected in corner` : 'No logo required'), warn: () => 'Logo visible but partly cropped', fail: () => 'Required logo not detected' },
  language: { pass: () => 'No prohibited words or topics detected', warn: () => 'Possible prohibited word at 00:19 – confidence 61%', fail: () => 'Prohibited word detected at 00:19' },
  spec: { pass: (s) => `Style consistent with "${s.style || 'Fast-paced'}" brief`, warn: () => 'Editing style partly differs from brief', fail: () => 'Hashtags / account tags missing from caption plan' },
};

const PLANS = {
  passed: {},
  needs_revision: { subtitles: 'fail', spec: 'warn' },
  manual_review: { duplicate: 'warn', language: 'warn' },
};

/** outcome: 'passed' | 'needs_revision' | 'manual_review' | 'auto' */
export function runVerification(spec = {}, outcome = 'auto') {
  let o = outcome;
  if (o === 'auto') { const r = Math.random(); o = r < 0.7 ? 'passed' : r < 0.85 ? 'manual_review' : 'needs_revision'; }
  const plan = PLANS[o];
  const checks = CHECKS.map((c) => {
    const result = plan[c.key] || 'pass';
    return { ...c, result, detail: DETAILS[c.key][result](spec) };
  });
  return { status: o, checks, ranAt: Date.now(), simulated: true };
}

export const VERIFY_LABEL = { passed: 'Passed', needs_revision: 'Needs revision', manual_review: 'Manual review required' };
