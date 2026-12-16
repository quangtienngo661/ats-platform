// Small SVG helpers for the report's diagrams (see diagrams.mjs).
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const text = (x, y, s, { size = 15, anchor = 'middle', bold = false, fill = '#111', italic = false } = {}) => {
  const lines = String(s).split('\n');
  const lh = size * 1.3;
  return lines.map((l, i) => `<text x="${x}" y="${y + (i - (lines.length - 1) / 2) * lh + size * 0.35}" font-size="${size}" text-anchor="${anchor}" ${bold ? 'font-weight="700"' : ''} ${italic ? 'font-style="italic"' : ''} fill="${fill}">${esc(l)}</text>`).join('');
};

export const box = (x, y, w, h, s, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${o.bg || '#fff'}" stroke="${o.stroke ?? '#334155'}" stroke-width="1.4"/>`
  + (s ? text(x + w / 2, o.top ? y + 18 : y + h / 2, s, { size: o.size ?? 15, bold: o.bold }) : '');

const halo = (x, y, s, size = 13) =>
  text(x, y, s, { size }).replace(/<text/g, '<text stroke="#fff" stroke-width="5" stroke-linejoin="round"') + text(x, y, s, { size });

export const line = (pts, o = {}) => {
  const path = `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${o.stroke ?? '#334155'}" stroke-width="1.4" ${o.dash ? 'stroke-dasharray="6 4"' : ''} ${o.both ? 'marker-start="url(#b)"' : ''} ${o.plain ? '' : 'marker-end="url(#a)"'}/>`;
  if (!o.label) return path;
  const last = pts[pts.length - 1];
  const [lx, ly] = o.at ?? [(pts[0][0] + last[0]) / 2, (pts[0][1] + last[1]) / 2 - 10];
  return path + halo(lx, ly, o.label);
};

export const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial"><defs><marker id="a" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#334155"/></marker><marker id="b" markerWidth="10" markerHeight="8" refX="1" refY="4" orient="auto"><path d="M10,0 L0,4 L10,8 z" fill="#334155"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;

const actor = (x, y, name) =>
  `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#334155" stroke-width="1.6"/><path d="M${x},${y + 13} v34 M${x - 22},${y + 26} h44 M${x},${y + 47} l-18,26 M${x},${y + 47} l18,26" stroke="#334155" stroke-width="1.6" fill="none"/>${text(x, y + 90, name, { bold: true, size: 14 })}`;

const useCase = (cx, cy, s, isNew) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="165" ry="26" fill="${isNew ? '#dcfce7' : '#fff'}" stroke="#334155" stroke-width="1.4"/>${text(cx, cy, s, { size: 14 })}`;

/** One actor per group; every use case is joined to its actor. `*` marks what Đồ án 2 adds or upgrades. */
export function useCases(title, groups) {
  const gap = 62;
  const heights = groups.map((g) => Math.max(Math.ceil(g.items.length / 2) * gap, 128));
  const H = 50 + heights.reduce((a, h) => a + h + 14, 0) + 34;
  let y = 50;
  let b = box(190, 10, 790, H - 46, title, { top: true, bold: true, rx: 4 });
  groups.forEach((g, gi) => {
    const rows = Math.ceil(g.items.length / 2);
    const top = y + (heights[gi] - rows * gap) / 2;
    const mid = y + heights[gi] / 2;
    const lines = [];
    const shapes = [];
    g.items.forEach((item, i) => {
      const cx = i % 2 ? 795 : 400;
      const cy = top + Math.floor(i / 2) * gap + gap / 2;
      // The right column is reached through the gap between two rows, so no line crosses another use case.
      lines.push(i % 2
        ? line([[112, mid - 10], [225, cy - gap / 2 + 2], [600, cy - gap / 2 + 2], [690, cy - 20]], { plain: true, stroke: '#94a3b8' })
        : line([[112, mid - 10], [cx - 165, cy]], { plain: true, stroke: '#94a3b8' }));
      shapes.push(useCase(cx, cy, item.replace('*', ''), item.startsWith('*')));
    });
    b += lines.join('') + shapes.join('') + actor(90, mid - 45, g.actor);
    y += heights[gi] + 14;
    if (gi < groups.length - 1) b += `<line x1="200" x2="970" y1="${y - 7}" y2="${y - 7}" stroke="#cbd5e1"/>`;
  });
  b += `<rect x="190" y="${H - 26}" width="18" height="14" fill="#dcfce7" stroke="#334155"/>` + text(215, H - 19, 'Mới hoặc được nâng cấp trong Đồ án 2', { anchor: 'start', size: 13 });
  return svg(1000, H, b);
}

export const diamond = (cx, cy, s) =>
  `<polygon points="${cx},${cy - 40} ${cx + 110},${cy} ${cx},${cy + 40} ${cx - 110},${cy}" fill="#fef3c7" stroke="#334155" stroke-width="1.4"/>${text(cx, cy, s, { size: 13 })}`;
export const start = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#111"/>`;
export const end = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#111"/>`;
export const lanes = (names, W, H) => names.map((n, i) => {
  const w = (W - 20) / names.length;
  return `<rect x="${10 + i * w}" y="10" width="${w}" height="${H - 20}" fill="none" stroke="#94a3b8"/><rect x="${10 + i * w}" y="10" width="${w}" height="34" fill="#f1f5f9" stroke="#94a3b8"/>${text(10 + i * w + w / 2, 27, n, { bold: true })}`;
}).join('');

/** steps: [from, to, label, isReturn] or { note, over: [from, to] }. */
export function sequence(actors, steps) {
  const W = 1000;
  const n = actors.length;
  const X = actors.map((_, i) => 80 + (i * (W - 160)) / (n - 1));
  const bw = Math.min(150, (W - 160) / (n - 1) - 12);
  let y = 100;
  let b = '';
  for (const s of steps) {
    if (s.note) {
      const h = 14 + s.note.split('\n').length * 18;
      const [a, z] = s.over;
      b += box(X[a] - 70, y - 14, X[z] - X[a] + 140, h, s.note, { bg: '#fef9c3', size: 13, rx: 2, stroke: '#a16207' });
      y += h + 18;
      continue;
    }
    const [f, t, label, ret] = s;
    const lines = label.split('\n').length;
    y += (lines - 1) * 17;
    if (f === t) {
      const left = f === n - 1;
      b += line([[X[f], y], [X[f] + 40, y], [X[f] + 40, y + 20], [X[f] + 4, y + 20]]);
      b += halo(0, 0, '') + text(left ? X[f] - 8 : X[f] + 48, y + 10, label, { size: 13, anchor: left ? 'end' : 'start' });
      y += 48;
      continue;
    }
    b += line([[X[f], y], [X[t], y]], { dash: ret, label, at: [(X[f] + X[t]) / 2, y - 11 - ((lines - 1) * 17) / 2] });
    y += 40;
  }
  const head = actors.map((a, i) =>
    line([[X[i], 66], [X[i], y]], { plain: true, dash: true, stroke: '#94a3b8' }) + box(X[i] - bw / 2, 14, bw, 52, a, { bg: '#dbeafe', size: 13, bold: true })).join('');
  return svg(W, y + 16, head + b);
}

/** entities: [name, x, y, fields, isNew]; rels: [parent, side, child, side, via points, parent offset, child offset, child cardinality = 'n']. */
export function erd(width, entities, rels, W, H) {
  const pos = {};
  let b = '';
  for (const [name, x, y, fields, isNew] of entities) {
    const h = 34 + fields.length * 18;
    pos[name] = { x, y, w: width, h };
    b += `<rect x="${x}" y="${y}" width="${width}" height="${h}" fill="#fff" stroke="#334155"/><rect x="${x}" y="${y}" width="${width}" height="26" fill="${isNew ? '#bbf7d0' : '#dbeafe'}" stroke="#334155"/>${text(x + width / 2, y + 13, name, { bold: true, size: 13 })}`;
    b += fields.map((f, i) => text(x + 8, y + 39 + i * 18, f, { anchor: 'start', size: 12 })).join('');
  }
  const point = (name, side, o) => {
    const q = pos[name];
    return { r: [q.x + q.w, q.y + q.h / 2 + o], l: [q.x, q.y + q.h / 2 + o], t: [q.x + q.w / 2 + o, q.y], b: [q.x + q.w / 2 + o, q.y + q.h] }[side];
  };
  const horizontal = (s) => s === 'r' || s === 'l';
  let l = '';
  for (const [a, sa, c, sc, via, oa = 0, oc = 0, card = 'n'] of rels) {
    const A = point(a, sa, oa);
    const C = point(c, sc, oc);
    let pts;
    if (via) pts = [A, ...via, C];
    else if (horizontal(sa) && horizontal(sc)) pts = [A, [(A[0] + C[0]) / 2, A[1]], [(A[0] + C[0]) / 2, C[1]], C];
    else if (!horizontal(sa) && !horizontal(sc)) pts = [A, [A[0], (A[1] + C[1]) / 2], [C[0], (A[1] + C[1]) / 2], C];
    else pts = [A, horizontal(sa) ? [C[0], A[1]] : [A[0], C[1]], C];
    const mark = ([x, y], s, t) => text(x + (s === 'l' ? -9 : 9), y + (s === 'b' ? 11 : s === 't' ? -10 : -9), t, { size: 12, bold: true });
    l += line(pts, { plain: true }) + mark(A, sa, '1') + mark(C, sc, card);
  }
  return svg(W, H, l + b);
}
