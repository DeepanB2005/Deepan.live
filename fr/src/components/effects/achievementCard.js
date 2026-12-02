// Draws one rich achievement card (title, competition, description, repo chip,
// prize photo + certificate) onto a canvas and returns it as an image URL that
// FlexCarousel can use as a normal `src`.

const W = 1600;
const H = 1000;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// [light, strong] accent per kind
const ACCENTS = {
  winner: ['#fde68a', '#f59e0b'],
  runner: ['#e2e8f0', '#94a3b8'],
  prize: ['#fbcfe8', '#ec4899'],
  leadership: ['#a5f3fc', '#22d3ee'],
};

const spacing = (ctx, px) => {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
};

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapText(ctx, text, maxW, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (!line || ctx.measureText(test).width <= maxW) {
      line = test;
      continue;
    }
    lines.push(line);
    line = words[i];
    if (lines.length === maxLines - 1) {
      line = words.slice(i).join(' ');
      break;
    }
  }
  if (line) lines.push(line);
  const out = lines.slice(0, Math.max(1, maxLines));
  let last = out[out.length - 1] || '';
  if (last && ctx.measureText(last).width > maxW) {
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) last = last.slice(0, -1);
    out[out.length - 1] = `${last.trimEnd()}…`;
  }
  return out;
}

function pill(ctx, x, y, text, color, { size = 24, h = 54, pad = 24 } = {}) {
  ctx.save();
  ctx.font = `700 ${size}px ${FONT}`;
  spacing(ctx, 3);
  const w = ctx.measureText(text).width + pad * 2;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + pad, y + h / 2 + 1);
  ctx.restore();
  return w;
}

function framedImage(ctx, img, cx, cy, maxW, maxH, angle, { pad = 14, frame = '#f8fafc' } = {}) {
  const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2, 26);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  roundRect(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.clip();
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  return { w: w + pad * 2, h: h + pad * 2 };
}

function placeholder(ctx, cx, cy, w, h, angle, mark, sub, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  roundRect(ctx, -w / 2, -h / 2, w, h, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fill();
  ctx.setLineDash([16, 12]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.font = `800 170px ${FONT}`;
  ctx.fillText(mark, 0, -20);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#fff';
  ctx.font = `500 28px ${FONT}`;
  ctx.fillText(sub, 0, 95);
  ctx.restore();
}

const shortUrl = (url) =>
  String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 38);

const initials = (text) =>
  String(text || '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '★';

export async function composeAchievementCard(a) {
  const [prize, cert] = await Promise.all([loadImage(a.prizeImage), loadImage(a.certificateImage)]);
  const [light, strong] = ACCENTS[a.kind] || ACCENTS.leadership;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  // background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#061018');
  bg.addColorStop(0.55, '#0a1c26');
  bg.addColorStop(1, '#130d20');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 950);
  g.addColorStop(0, 'rgba(67,251,241,0.24)');
  g.addColorStop(1, 'rgba(67,251,241,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W, H, 0, W, H, 850);
  g.addColorStop(0, 'rgba(244,114,182,0.2)');
  g.addColorStop(1, 'rgba(244,114,182,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // border
  const bd = ctx.createLinearGradient(0, 0, W, H);
  bd.addColorStop(0, 'rgba(67,251,241,0.7)');
  bd.addColorStop(1, 'rgba(244,114,182,0.6)');
  roundRect(ctx, 12, 12, W - 24, H - 24, 44);
  ctx.lineWidth = 3;
  ctx.strokeStyle = bd;
  ctx.stroke();

  // ---- left column -------------------------------------------------------
  const X = 90;
  const COL = 700;
  const badgeW = pill(ctx, X, 100, (a.rank || '').toUpperCase(), light);
  if (a.year) {
    ctx.font = `600 28px ${FONT}`;
    spacing(ctx, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText(String(a.year), X + badgeW + 26, 100 + 37);
  }
  spacing(ctx, 0);

  // title (shrinks to stay within 3 lines)
  let titleLines = [];
  let titleSize = 68;
  for (const size of [68, 58, 50]) {
    titleSize = size;
    ctx.font = `800 ${size}px ${FONT}`;
    titleLines = wrapText(ctx, a.title, COL, 4);
    if (titleLines.length <= 3) break;
  }
  titleLines = titleLines.slice(0, 3);
  const titleLH = titleSize * 1.18;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(67,251,241,0.25)';
  ctx.shadowBlur = 18;
  let y = 250;
  for (const line of titleLines) {
    ctx.fillText(line, X, y);
    y += titleLH;
  }
  ctx.shadowColor = 'transparent';

  // competition
  y += 8;
  ctx.fillStyle = strong;
  ctx.save();
  ctx.translate(X + 11, y - 12);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = '#a5f3fc';
  const compLines = wrapText(ctx, a.competition, COL - 40, 2);
  for (const line of compLines) {
    ctx.fillText(line, X + 40, y);
    y += 46;
  }

  // divider
  y += 10;
  const dv = ctx.createLinearGradient(X, 0, X + 220, 0);
  dv.addColorStop(0, strong);
  dv.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = dv;
  ctx.fillRect(X, y, 220, 4);
  y += 52;

  // description fills whatever space is left above the footer chip
  const chipH = 66;
  const chipY = H - 100 - chipH;
  ctx.font = `400 30px ${FONT}`;
  ctx.fillStyle = 'rgba(226,240,245,0.8)';
  const descLH = 44;
  const maxDesc = Math.max(1, Math.floor((chipY - 36 - y) / descLH));
  for (const line of wrapText(ctx, a.description, COL, maxDesc)) {
    ctx.fillText(line, X, y);
    y += descLH;
  }

  // footer chip: repo link (or organisation for roles)
  const chipText = a.gitUrl ? shortUrl(a.gitUrl) : a.org;
  if (chipText) {
    ctx.font = `800 26px ${FONT}`;
    const icon = a.gitUrl ? '</>' : '★';
    const iconW = ctx.measureText(icon).width;
    ctx.font = `600 27px ${FONT}`;
    const full = a.gitUrl ? `${chipText}  ↗` : chipText;
    const textW = Math.min(ctx.measureText(full).width, COL - 150);
    const chipW = 34 + iconW + 20 + textW + 34;
    roundRect(ctx, X, chipY, chipW, chipH, chipH / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = strong;
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'middle';
    ctx.font = `800 26px ${FONT}`;
    ctx.fillStyle = strong;
    ctx.fillText(icon, X + 34, chipY + chipH / 2 + 1);
    ctx.font = `600 27px ${FONT}`;
    ctx.fillStyle = '#fff';
    ctx.fillText(full, X + 34 + iconW + 20, chipY + chipH / 2 + 1, textW);
    ctx.textBaseline = 'alphabetic';
  }

  // ---- right column: certificate + prize ---------------------------------
  if (cert && prize) {
    const c = framedImage(ctx, cert, 1190, 410, 640, 440, -3);
    const p = framedImage(ctx, prize, 1010, 735, 400, 290, 4, { frame: light });
    pill(ctx, 1190 + c.w / 2 - 250, 410 - c.h / 2 - 27, 'CERTIFICATE', '#a5f3fc', { size: 20, h: 46, pad: 20 });
    pill(ctx, 1010 - p.w / 2 + 14, 735 - p.h / 2 - 23, 'PRIZE', light, { size: 20, h: 46, pad: 20 });
  } else if (cert || prize) {
    const img = cert || prize;
    const f = framedImage(ctx, img, 1185, 500, 640, 620, -2, { frame: cert ? '#f8fafc' : light });
    pill(ctx, 1185 - f.w / 2 + 20, 500 - f.h / 2 - 27, cert ? 'CERTIFICATE' : 'PRIZE', cert ? '#a5f3fc' : light, {
      size: 20,
      h: 46,
      pad: 20,
    });
  } else {
    placeholder(ctx, 1185, 500, 600, 520, -2, initials(a.org || a.competition), a.org || a.competition || '', light);
  }

  return canvas.toDataURL('image/jpeg', 0.92);
}