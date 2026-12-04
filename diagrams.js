// Thư viện vẽ sơ đồ mạch logic SVG sắc nét cho các câu hỏi có hình
(function () {
  const S = 'var(--svg-stroke, #1e293b)';
  const F = 'var(--svg-fill, #ffffff)';

  function svgWrap(w, h, body, caption) {
    const cap = caption
      ? `<text x="${w / 2}" y="${h - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${S}">${caption}</text>`
      : '';
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="font-family:Segoe UI,sans-serif">${body}${cap}</svg>`;
  }

  function gatePath(type, x, y, w = 52, h = 40) {
    let shape = '';
    const midY = y + h / 2;
    const isInv = type === 'NAND' || type === 'NOR' || type === 'XNOR';
    const base = type.replace(/^N/, '').replace('XNOR', 'XOR');

    if (base === 'AND') {
      shape = `<path d="M${x},${y} L${x + w * 0.55},${y} A${w * 0.45},${h / 2} 0 0,1 ${x + w * 0.55},${y + h} L${x},${y + h} Z" fill="${F}" stroke="${S}" stroke-width="2"/>`;
    } else if (base === 'OR') {
      shape = `<path d="M${x},${y} Q${x + 14},${midY} ${x},${y + h} L${x + w * 0.45},${y + h} Q${x + w * 0.85},${y + h} ${x + w},${midY} Q${x + w * 0.85},${y} ${x + w * 0.45},${y} Z" fill="${F}" stroke="${S}" stroke-width="2"/>`;
    } else if (base === 'XOR') {
      shape = `<path d="M${x - 7},${y} Q${x + 7},${midY} ${x - 7},${y + h}" fill="none" stroke="${S}" stroke-width="2"/>` +
              `<path d="M${x},${y} Q${x + 14},${midY} ${x},${y + h} L${x + w * 0.45},${y + h} Q${x + w * 0.85},${y + h} ${x + w},${midY} Q${x + w * 0.85},${y} ${x + w * 0.45},${y} Z" fill="${F}" stroke="${S}" stroke-width="2"/>`;
    } else if (type === 'NOT') {
      shape = `<polygon points="${x},${y + 4} ${x + 30},${midY} ${x},${y + h - 4}" fill="${F}" stroke="${S}" stroke-width="2"/>` +
              `<circle cx="${x + 34}" cy="${midY}" r="4" fill="${F}" stroke="${S}" stroke-width="2"/>`;
      return { svg: shape, outX: x + 38, midY };
    }

    let outX = x + w;
    if (isInv) {
      shape += `<circle cx="${x + w + 5}" cy="${midY}" r="4.5" fill="${F}" stroke="${S}" stroke-width="2"/>`;
      outX = x + w + 10;
    }
    return { svg: shape, outX, midY };
  }

  function simpleGate(type, inputs, caption) {
    const h = inputs.length === 3 ? 52 : 42;
    const x = 70, y = 18;
    const g = gatePath(type, x, y, 54, h);
    let body = g.svg;
    const step = h / (inputs.length + 1);
    inputs.forEach((lbl, i) => {
      const iy = y + step * (i + 1);
      body += `<line x1="36" y1="${iy}" x2="${x + (type.includes('OR') ? 5 : 0)}" y2="${iy}" stroke="${S}" stroke-width="2"/>`;
      body += `<text x="28" y="${iy + 4}" text-anchor="end" font-size="13" font-weight="700" fill="${S}">${lbl}</text>`;
    });
    body += `<line x1="${g.outX}" y1="${g.midY}" x2="${g.outX + 34}" y2="${g.midY}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${g.outX + 42}" y="${g.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
    return svgWrap(210, h + 46, body, caption);
  }

  function tiedGate(type, caption) {
    const x = 76, y = 18, h = 42;
    const g = gatePath(type, x, y, 54, h);
    let body = g.svg;
    const y1 = y + 12, y2 = y + 30;
    const ix = x + (type.includes('OR') ? 5 : 0);
    body += `<line x1="30" y1="${g.midY}" x2="54" y2="${g.midY}" stroke="${S}" stroke-width="2"/>`;
    body += `<circle cx="54" cy="${g.midY}" r="2.5" fill="${S}"/>`;
    body += `<polyline points="${ix},${y1} 54,${y1} 54,${y2} ${ix},${y2}" fill="none" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="22" y="${g.midY + 4}" text-anchor="end" font-size="13" font-weight="700" fill="${S}">A</text>`;
    body += `<line x1="${g.outX}" y1="${g.midY}" x2="${g.outX + 34}" y2="${g.midY}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${g.outX + 42}" y="${g.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
    return svgWrap(215, 88, body, caption);
  }

  function gateWithConst(type, constVal, caption) {
    const x = 84, y = 18, h = 42;
    const g = gatePath(type, x, y, 54, h);
    let body = g.svg;
    const ix = x + (type.includes('OR') ? 5 : 0);
    const y1 = y + 12, y2 = y + 30;
    body += `<line x1="36" y1="${y1}" x2="${ix}" y2="${y1}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="28" y="${y1 + 4}" text-anchor="end" font-size="13" font-weight="700" fill="${S}">A</text>`;
    body += `<line x1="36" y1="${y2}" x2="${ix}" y2="${y2}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="28" y="${y2 + 4}" text-anchor="end" font-size="13" font-weight="700" fill="#2563eb">${constVal}</text>`;
    body += `<line x1="${g.outX}" y1="${g.midY}" x2="${g.outX + 34}" y2="${g.midY}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${g.outX + 42}" y="${g.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
    return svgWrap(225, 88, body, caption);
  }

  function twoStageGate(g1Type, g2Type, inputs, caption) {
    const h = inputs.length === 3 ? 50 : 42;
    const g1 = gatePath(g1Type, 60, 18, 52, h);
    let body = g1.svg;
    const step = h / (inputs.length + 1);
    inputs.forEach((lbl, i) => {
      const iy = 18 + step * (i + 1);
      body += `<line x1="28" y1="${iy}" x2="${60 + (g1Type.includes('OR') ? 5 : 0)}" y2="${iy}" stroke="${S}" stroke-width="2"/>`;
      body += `<text x="22" y="${iy + 4}" text-anchor="end" font-size="13" font-weight="700" fill="${S}">${lbl}</text>`;
    });
    if (g2Type === 'NOT') {
      const g2 = gatePath('NOT', g1.outX + 16, 18 + (h - 36) / 2, 30, 36);
      body += `<line x1="${g1.outX}" y1="${g1.midY}" x2="${g1.outX + 16}" y2="${g1.midY}" stroke="${S}" stroke-width="2"/>`;
      body += g2.svg;
      body += `<line x1="${g2.outX}" y1="${g2.midY}" x2="${g2.outX + 28}" y2="${g2.midY}" stroke="${S}" stroke-width="2"/>`;
      body += `<text x="${g2.outX + 35}" y="${g2.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
      return svgWrap(255, h + 46, body, caption);
    } else {
      // tied gate
      const x2 = g1.outX + 26;
      const g2 = gatePath(g2Type, x2, 18 + (h - 42) / 2, 52, 42);
      const ix2 = x2 + (g2Type.includes('OR') ? 5 : 0);
      body += g2.svg;
      body += `<line x1="${g1.outX}" y1="${g1.midY}" x2="${x2 - 14}" y2="${g1.midY}" stroke="${S}" stroke-width="2"/>`;
      body += `<circle cx="${x2 - 14}" cy="${g1.midY}" r="2.5" fill="${S}"/>`;
      body += `<polyline points="${ix2},${g2.midY - 9} ${x2 - 14},${g2.midY - 9} ${x2 - 14},${g2.midY + 9} ${ix2},${g2.midY + 9}" fill="none" stroke="${S}" stroke-width="2"/>`;
      body += `<line x1="${g2.outX}" y1="${g2.midY}" x2="${g2.outX + 28}" y2="${g2.midY}" stroke="${S}" stroke-width="2"/>`;
      body += `<text x="${g2.outX + 35}" y="${g2.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
      return svgWrap(280, h + 46, body, caption);
    }
  }

  function enableCircuit(g1Type, invIdx, g2Type, caption) {
    // invIdx: 0 (b1), 1 (b2), 2 (b3)
    const x1 = 96, y1 = 16, h1 = 50;
    const g1 = gatePath(g1Type, x1, y1, 52, h1);
    const ix1 = x1 + (g1Type.includes('OR') ? 5 : 0);
    let body = g1.svg;
    const labels = ['b1', 'b2', 'b3'];
    labels.forEach((lbl, i) => {
      const iy = y1 + (i + 1) * 12.5;
      body += `<text x="22" y="${iy + 4}" text-anchor="end" font-size="12" font-weight="700" fill="${S}">${lbl}</text>`;
      if (i === invIdx) {
        body += `<line x1="28" y1="${iy}" x2="42" y2="${iy}" stroke="${S}" stroke-width="2"/>`;
        body += `<polygon points="42,${iy - 6} 58,${iy} 42,${iy + 6}" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
        body += `<circle cx="62" cy="${iy}" r="3" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
        body += `<line x1="65" y1="${iy}" x2="${ix1}" y2="${iy}" stroke="${S}" stroke-width="2"/>`;
      } else {
        body += `<line x1="28" y1="${iy}" x2="${ix1}" y2="${iy}" stroke="${S}" stroke-width="2"/>`;
      }
    });
    const x2 = g1.outX + 28, y2 = 42, h2 = 42;
    const g2 = gatePath(g2Type, x2, y2, 52, h2);
    const ix2 = x2 + (g2Type.includes('OR') ? 5 : 0);
    body += g2.svg;
    body += `<polyline points="${g1.outX},${g1.midY} ${x2 - 14},${g1.midY} ${x2 - 14},${y2 + 12} ${ix2},${y2 + 12}" fill="none" stroke="${S}" stroke-width="2"/>`;
    body += `<line x1="${x2 - 34}" y1="${y2 + 30}" x2="${ix2}" y2="${y2 + 30}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${x2 - 40}" y="${y2 + 34}" text-anchor="end" font-size="13" font-weight="700" fill="#2563eb">A</text>`;
    body += `<line x1="${g2.outX}" y1="${g2.midY}" x2="${g2.outX + 28}" y2="${g2.midY}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${g2.outX + 35}" y="${g2.midY + 4}" font-size="13" font-weight="700" fill="${S}">Y</text>`;
    return svgWrap(320, 110, body, caption);
  }

  function blockBox(title, leftPins, rightPins, caption, extra = '') {
    const maxPins = Math.max(leftPins.length, rightPins.length);
    const boxH = Math.max(96, maxPins * 20 + 26);
    const boxW = 110;
    const x = 95, y = 24;
    let body = `<rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="4" fill="${F}" stroke="${S}" stroke-width="2"/>`;
    body += `<text x="${x + boxW / 2}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${S}">${title}</text>`;
    leftPins.forEach((p, i) => {
      const py = y + 18 + i * 20;
      const inv = p.startsWith('o:');
      const lbl = inv ? p.slice(2) : p;
      if (inv) {
        body += `<line x1="${x - 32}" y1="${py}" x2="${x - 8}" y2="${py}" stroke="${S}" stroke-width="1.8"/>`;
        body += `<circle cx="${x - 4}" cy="${py}" r="4" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
      } else {
        body += `<line x1="${x - 32}" y1="${py}" x2="${x}" y2="${py}" stroke="${S}" stroke-width="1.8"/>`;
      }
      body += `<text x="${x + 6}" y="${py + 4}" font-size="11" font-weight="700" fill="${S}">${lbl}</text>`;
    });
    rightPins.forEach((p, i) => {
      const py = y + 18 + i * 20;
      const inv = p.startsWith('o:');
      const lbl = inv ? p.slice(2) : p;
      if (inv) {
        body += `<circle cx="${x + boxW + 4}" cy="${py}" r="4" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
        body += `<line x1="${x + boxW + 8}" y1="${py}" x2="${x + boxW + 32}" y2="${py}" stroke="${S}" stroke-width="1.8"/>`;
      } else {
        body += `<line x1="${x + boxW}" y1="${py}" x2="${x + boxW + 32}" y2="${py}" stroke="${S}" stroke-width="1.8"/>`;
      }
      body += `<text x="${x + boxW - 6}" y="${py + 4}" text-anchor="end" font-size="11" font-weight="700" fill="${S}">${lbl}</text>`;
    });
    body += extra;
    return svgWrap(300, boxH + 54, body, caption);
  }

  function flipFlop(type, clkFalling, caption) {
    const x = 95, y = 28, w = 100, h = 92;
    let body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${F}" stroke="${S}" stroke-width="2"/>`;
    // PR (active low top)
    body += `<line x1="${x + w / 2}" y1="6" x2="${x + w / 2}" y2="${y - 8}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<circle cx="${x + w / 2}" cy="${y - 4}" r="4" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<text x="${x + w / 2}" y="${y + 15}" text-anchor="middle" font-size="11" font-weight="700" fill="${S}">PR</text>`;
    // CLR (active low bottom)
    body += `<circle cx="${x + w / 2}" cy="${y + h + 4}" r="4" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<line x1="${x + w / 2}" y1="${y + h + 8}" x2="${x + w / 2}" y2="${y + h + 22}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<text x="${x + w / 2}" y="${y + h - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${S}">CLR</text>`;
    // Inputs
    if (type === 'JK') {
      body += `<line x1="${x - 32}" y1="${y + 20}" x2="${x}" y2="${y + 20}" stroke="${S}" stroke-width="1.8"/>`;
      body += `<text x="${x + 8}" y="${y + 24}" font-size="12" font-weight="700" fill="${S}">J</text>`;
      body += `<line x1="${x - 32}" y1="${y + 72}" x2="${x}" y2="${y + 72}" stroke="${S}" stroke-width="1.8"/>`;
      body += `<text x="${x + 8}" y="${y + 76}" font-size="12" font-weight="700" fill="${S}">K</text>`;
    } else {
      body += `<line x1="${x - 32}" y1="${y + 24}" x2="${x}" y2="${y + 24}" stroke="${S}" stroke-width="1.8"/>`;
      body += `<text x="${x + 8}" y="${y + 28}" font-size="12" font-weight="700" fill="${S}">${type}</text>`;
    }
    // CLK
    const cy = y + 46;
    body += `<polygon points="${x},${cy - 6} ${x + 10},${cy} ${x},${cy + 6}" fill="none" stroke="${S}" stroke-width="1.8"/>`;
    if (clkFalling) {
      body += `<circle cx="${x - 4}" cy="${cy}" r="4" fill="${F}" stroke="${S}" stroke-width="1.8"/>`;
      body += `<line x1="${x - 32}" y1="${cy}" x2="${x - 8}" y2="${cy}" stroke="${S}" stroke-width="1.8"/>`;
    } else {
      body += `<line x1="${x - 32}" y1="${cy}" x2="${x}" y2="${cy}" stroke="${S}" stroke-width="1.8"/>`;
    }
    body += `<text x="${x + 14}" y="${cy + 4}" font-size="11" font-weight="700" fill="${S}">CLK</text>`;
    // Q, Q'
    body += `<line x1="${x + w}" y1="${y + 24}" x2="${x + w + 32}" y2="${y + 24}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<text x="${x + w - 8}" y="${y + 28}" text-anchor="end" font-size="12" font-weight="700" fill="${S}">Q</text>`;
    body += `<line x1="${x + w}" y1="${y + 70}" x2="${x + w + 32}" y2="${y + 70}" stroke="${S}" stroke-width="1.8"/>`;
    body += `<text x="${x + w - 8}" y="${y + 74}" text-anchor="end" font-size="12" font-weight="700" fill="${S}" text-decoration="overline">Q</text>`;
    return svgWrap(290, 166, body, caption);
  }

  function counterDiagram(desc, caption) {
    return svgWrap(
      420,
      92,
      `<rect x="10" y="10" width="400" height="54" rx="10" fill="${F}" stroke="${S}" stroke-width="1.8"/>` +
      `<text x="210" y="33" text-anchor="middle" font-size="13" font-weight="700" fill="${S}">${desc[0]}</text>` +
      `<text x="210" y="53" text-anchor="middle" font-size="12" fill="#2563eb">${desc[1]}</text>`,
      caption
    );
  }

  function sevenSeg(type, caption) {
    const common = type === 'CC' ? 'Catod chung (K nối GND → mức 1 sáng LED)' : 'Anod chung (A nối +VCC → mức 0 sáng LED)';
    const segs = `
      <g transform="translate(155,14)">
        <rect x="12" y="4" width="32" height="6" rx="3" fill="#ef4444"/><text x="28" y="2" font-size="10" text-anchor="middle" fill="${S}">a</text>
        <rect x="44" y="10" width="6" height="28" rx="3" fill="#ef4444"/><text x="58" y="27" font-size="10" fill="${S}">b</text>
        <rect x="44" y="44" width="6" height="28" rx="3" fill="#ef4444"/><text x="58" y="61" font-size="10" fill="${S}">c</text>
        <rect x="12" y="72" width="32" height="6" rx="3" fill="#ef4444"/><text x="28" y="88" font-size="10" text-anchor="middle" fill="${S}">d</text>
        <rect x="6" y="44" width="6" height="28" rx="3" fill="#ef4444"/><text x="-2" y="61" font-size="10" fill="${S}">e</text>
        <rect x="6" y="10" width="6" height="28" rx="3" fill="#ef4444"/><text x="-2" y="27" font-size="10" fill="${S}">f</text>
        <rect x="12" y="38" width="32" height="6" rx="3" fill="#ef4444"/><text x="28" y="36" font-size="10" text-anchor="middle" fill="${S}">g</text>
      </g>
      <text x="190" y="116" text-anchor="middle" font-size="12" font-weight="600" fill="#2563eb">${common}</text>
    `;
    return svgWrap(380, 140, segs, caption);
  }

  const DIAGRAMS = {
    '2.1': () => simpleGate('AND', ['A', 'B'], 'Hình 2.1'),
    '2.2': () => simpleGate('OR', ['A', 'B'], 'Hình 2.2'),
    '2.3': () => simpleGate('NAND', ['A', 'B'], 'Hình 2.3'),
    '2.4': () => simpleGate('NOR', ['A', 'B'], 'Hình 2.4'),
    '2.5': () => simpleGate('XOR', ['A', 'B'], 'Hình 2.5'),
    '2.6': () => simpleGate('XNOR', ['A', 'B'], 'Hình 2.6'),
    '2.7': () => simpleGate('AND', ['A', 'B', 'C'], 'Hình 2.7'),
    '2.8': () => simpleGate('NAND', ['A', 'B', 'C'], 'Hình 2.8'),
    '2.9': () => simpleGate('OR', ['A', 'B', 'C'], 'Hình 2.9'),
    '2.10': () => simpleGate('NOR', ['A', 'B', 'C'], 'Hình 2.10'),
    '2.11': () => tiedGate('NAND', 'Hình 2.11'),
    '2.12': () => tiedGate('NOR', 'Hình 2.12'),
    '2.12a': () => counterDiagram(['Mạch MUX 4–1 bằng cổng AND–OR (B, A chọn kênh I0..I3)', '4 cổng AND: B\'A\'I0, B\'AI1, BA\'I2, BAI3 → đưa vào cổng OR → Y'], 'Hình 2.12a'),
    '2.13': () => twoStageGate('NAND', 'NAND', ['A', 'B'], 'Hình 2.13'),
    '2.13a': () => twoStageGate('AND', 'NOT', ['A', 'B'], 'Hình 2.13a'),
    '2.13b': () => twoStageGate('NAND', 'NOT', ['A', 'B'], 'Hình 2.13b'),
    '2.13c': () => twoStageGate('OR', 'NOT', ['A', 'B'], 'Hình 2.13c'),
    '2.13d': () => twoStageGate('NOR', 'NOT', ['A', 'B'], 'Hình 2.13d'),
    '2.14': () => counterDiagram(['A → NOR(nối tắt) = A\' ; B → NOR(nối tắt) = B\'', 'Cả hai đưa vào cổng NOR thứ 3 → Y = (A\' + B\')\''], 'Hình 2.14'),
    '2.15': () => twoStageGate('NOR', 'NOR', ['A', 'B'], 'Hình 2.15'),
    '2.16': () => counterDiagram(['A → NAND(nối tắt) = A\' ; B → NAND(nối tắt) = B\'', 'Cả hai đưa vào cổng NAND thứ 3 → Y = (A\' · B\')\''], 'Hình 2.16'),
    '2.17': () => twoStageGate('NAND', 'NAND', ['A', 'B', 'C'], 'Hình 2.17'),
    '2.18': () => twoStageGate('NOR', 'NOR', ['A', 'B', 'C'], 'Hình 2.18'),
    '2.19': () => counterDiagram(['(A, B) → AND1 ; (C, D) → AND2', 'Ngõ ra AND1 và AND2 → AND3 → Y'], 'Hình 2.19'),
    '2.20': () => counterDiagram(['(A, B) → OR1 ; (C, D) → OR2', 'Ngõ ra OR1 và OR2 → OR3 → Y'], 'Hình 2.20'),
    '2.21': () => counterDiagram(['(A,B)→NAND→NAND(đảo) = A·B ; (C,D)→NAND→NAND(đảo) = C·D', 'Đưa vào cổng NAND cuối → Y = (A·B·C·D)\''], 'Hình 2.21'),
    '2.22': () => counterDiagram(['(A,B)→NOR→NOR(đảo) = A+B ; (C,D)→NOR→NOR(đảo) = C+D', 'Đưa vào cổng NOR cuối → Y = (A+B+C+D)\''], 'Hình 2.22'),
    '2.23': () => gateWithConst('AND', '0', 'Hình 2.23'),
    '2.24': () => gateWithConst('AND', '1', 'Hình 2.24'),
    '2.25': () => gateWithConst('NAND', '0', 'Hình 2.25'),
    '2.26': () => gateWithConst('NAND', '1', 'Hình 2.26'),
    '2.27': () => gateWithConst('OR', '0', 'Hình 2.27'),
    '2.28': () => gateWithConst('OR', '1', 'Hình 2.28'),
    '2.29': () => gateWithConst('NOR', '0', 'Hình 2.29'),
    '2.30': () => gateWithConst('NOR', '1', 'Hình 2.30'),
    '2.47': () => gateWithConst('XOR', '0', 'Hình 2.47'),
    '2.48': () => gateWithConst('XOR', '1', 'Hình 2.48'),
    '2.49': () => tiedGate('XOR', 'Hình 2.49'),
    '2.50': () => gateWithConst('XNOR', '0', 'Hình 2.50'),
    '2.51': () => gateWithConst('XNOR', '1', 'Hình 2.51'),
    '2.52': () => tiedGate('XNOR', 'Hình 2.52'),
    '2.31': () => tiedGate('NAND', 'Hình 2.31'),
    '2.32': () => tiedGate('NOR', 'Hình 2.32'),
    '2.33': () => simpleGate('AND', ['A (500Hz)', 'B (0.5Hz)'], 'Hình 2.33'),
    '2.34': () => enableCircuit('NOR', 0, 'AND', 'Hình 2.34'),
    '2.34a': () => enableCircuit('NAND', 0, 'OR', 'Hình 2.34a'),
    '2.44': () => enableCircuit('NAND', 0, 'XOR', 'Hình 2.44'),
    '2.45': () => enableCircuit('OR', 0, 'OR', 'Hình 2.45'),
    '2.46': () => enableCircuit('OR', 0, 'XOR', 'Hình 2.46'),
    '2.53': () => enableCircuit('AND', 0, 'XNOR', 'Hình 2.53'),
    '2.54': () => enableCircuit('AND', 0, 'AND', 'Hình 2.54'),
    '2.35': () => enableCircuit('OR', 1, 'OR', 'Hình 2.35'),
    '2.35a': () => enableCircuit('OR', 1, 'XOR', 'Hình 2.35a'),
    '2.36': () => enableCircuit('NOR', 1, 'AND', 'Hình 2.36'),
    '2.37': () => enableCircuit('NOR', 2, 'AND', 'Hình 2.37'),
    '2.38': () => enableCircuit('OR', 2, 'OR', 'Hình 2.38'),
    '2.39': () => enableCircuit('AND', 2, 'XNOR', 'Hình 2.39'),
    '2.41': () => enableCircuit('AND', 2, 'AND', 'Hình 2.41'),
    '2.42': () => enableCircuit('NAND', 2, 'XOR', 'Hình 2.42'),
    '2.43': () => enableCircuit('OR', 2, 'XOR', 'Hình 2.43'),
    '3.1': () => blockBox('MUX 4–1', ['I3', 'I2', 'I1', 'I0', 'o:G', 'B', 'A'], ['Y'], 'Hình 3.1 (G tích cực mức thấp)'),
    '3.2': () => blockBox('MUX 4–1', ['I3', 'I2', 'I1', 'I0', 'G', 'B', 'A'], ['Y'], 'Hình 3.2 (G tích cực mức cao)'),
    '3.3': () => counterDiagram(['MUX 8–1: C=x, B=y, A=z, G\'=GND (cho phép)', 'D1, D3, D6, D7 nối +VCC (1) ; D0, D2, D4, D5 nối GND (0)'], 'Hình 3.3'),
    '3.4': () => blockBox('DEMUX 1–8', ['Z', 'A (LSB)', 'B', 'C', 'o:E'], ['Y0..Y7'], 'Hình 3.4 (E tích cực mức thấp)'),
    '3.5': () => blockBox('DEMUX 1–8', ['Z', 'A (LSB)', 'B', 'C', 'E'], ['Y0..Y7'], 'Hình 3.5 (E tích cực mức cao)'),
    '3.6': () => blockBox('DECODER 2–4', ['A (LSB)', 'B', 'o:G'], ['o:Y0', 'o:Y1', 'o:Y2', 'o:Y3'], 'Hình 3.6 (G, Y tích cực thấp)'),
    '3.7': () => blockBox('DECODER 2–4', ['A (LSB)', 'B', 'o:G'], ['Y0', 'Y1', 'Y2', 'Y3'], 'Hình 3.7 (G tích cực thấp, Y tích cực cao)'),
    '3.9': () => counterDiagram(['DECODER 3–8 (C=z, B=y, A=x; E\'=GND; ngõ ra tích cực thấp)', 'Y1\', Y3\', Y5\', Y7\' → cổng NAND → G = f(x,y,z)'], 'Hình 3.9'),
    '3.10': () => counterDiagram(['DECODER 3–8 (C=z, B=y, A=x; E\'=GND; ngõ ra tích cực thấp)', 'Y0\', Y2\', Y4\', Y6\' → cổng AND → G = f(x,y,z)'], 'Hình 3.10'),
    '3.11': () => counterDiagram(['DECODER 3–8 (C=z, B=y, A=x; E\'=GND; ngõ ra tích cực cao)', 'Y1, Y3, Y5, Y7 → cổng OR → G = f(x,y,z)'], 'Hình 3.11'),
    '3.12': () => counterDiagram(['DECODER 3–8 (C=z, B=y, A=x; E\'=GND; ngõ ra tích cực cao)', 'Y0, Y2, Y4, Y6 → cổng NOR → G = f(x,y,z)'], 'Hình 3.12'),
    '3.13': () => sevenSeg('CC', 'Hình 3.13 (Catod chung)'),
    '3.14': () => sevenSeg('CA', 'Hình 3.14 (Anod chung)'),
    '3.15': () => blockBox('ENCODER 8–3', ['I0..I7 (mức cao)', 'o:E'], ['A (LSB)', 'B', 'C'], 'Hình 3.15 (Ưu tiên I7→I0)'),
    '3.16': () => blockBox('ENCODER 8–3', ['o:I0..I7 (mức thấp)', 'o:E'], ['A (LSB)', 'B', 'C'], 'Hình 3.16 (Ngõ vào tích cực thấp)'),
    '3.17': () => blockBox('HA (Half Adder)', ['A', 'B'], ['S', 'C'], 'Hình 3.17'),
    '3.18': () => blockBox('FA (Full Adder)', ['A', 'B', 'C-1'], ['S', 'C'], 'Hình 3.18'),
    '3.19': () => blockBox('DECODER 2–4', ['A (MSB)', 'B'], ['Y0', 'Y1', 'Y2', 'Y3'], 'Hình 3.19'),
    '3.20': () => blockBox('DECODER 2–4', ['A (MSB)', 'B'], ['o:Y0', 'o:Y1', 'o:Y2', 'o:Y3'], 'Hình 3.20'),
    '3.21': () => blockBox('DECODER 2–4', ['A (MSB)', 'B', 'E'], ['o:Y0', 'o:Y1', 'o:Y2', 'o:Y3'], 'Hình 3.21 (E tích cực cao)'),
    '3.22': () => blockBox('IC 74138', ['A, B, C', 'G1', 'o:G2A', 'o:G2B'], ['o:Y0..Y7'], 'Hình 3.22 (IC giải mã 3–8)'),
    '3.23': () => counterDiagram(['74LS138 (G1=+VCC, G2A=G2B=GND — đang cho phép)', 'Y4\', Y5\', Y6\' → cổng AND → F'], 'Hình 3.23'),
    '3.24': () => counterDiagram(['DECODER 2–4 (ngõ ra tích cực cao)', 'Y0, Y1, Y3 → cổng OR → F'], 'Hình 3.24'),
    '3.25': () => counterDiagram(['DECODER 2–4 (ngõ ra tích cực cao)', 'Y0, Y2 → cổng OR → F'], 'Hình 3.25'),
    '3.26': () => counterDiagram(['74LS138 (G1=GND, G2A=G2B=GND → IC bị KHÓA!)', 'Tất cả Y0\'..Y7\' = 1 → Y4\', Y5\', Y6\' vào cổng AND → F'], 'Hình 3.26'),
    '3.27': () => counterDiagram(['74LS138 (G1=+VCC, G2A=G2B=GND — cho phép)', '(Y0\',Y1\')→AND ; (Y6\',Y7\')→AND ; 2 ngõ ra → AND → F'], 'Hình 3.27'),
    '3.28': () => counterDiagram(['74LS138 (G1=+VCC, G2A=G2B=GND — cho phép)', '(Y0\',Y1\')→AND ; (Y6\',Y7\')→AND ; 2 ngõ ra → AND → F'], 'Hình 3.28'),
    '3.29': () => counterDiagram(['74LS154 (4–16, E0=E1=GND — cho phép, Y\' tích cực thấp)', 'Y0\', Y7\' → cổng AND → F'], 'Hình 3.29'),
    '3.30': () => counterDiagram(['74LS154 (E0=E1=GND — cho phép, Y\' tích cực thấp)', 'Y0\', Y15\' → cổng AND → F'], 'Hình 3.30'),
    '3.31': () => counterDiagram(['74LS154 (E0=+VCC, E1=+VCC → IC bị KHÓA!)', 'Tất cả Y\' = 1 → Y0\', Y15\' vào cổng AND → F'], 'Hình 3.31'),
    '3.32': () => blockBox('ENCODER 4–2', ['X0', 'X1', 'X2', 'X3'], ['Y0', 'Y1'], 'Hình 3.32'),
    '3.33': () => counterDiagram(['74LS148 (8–3 ưu tiên, tất cả ngõ vào/ra tích cực mức thấp)', 'EI = GND (cho phép), I0..I7 = 0 (tất cả tích cực, I7 ưu tiên nhất)'], 'Hình 3.33'),
    '3.34': () => counterDiagram(['74LS148 (EI = +VCC → IC KHÔNG hoạt động!)', 'Tất cả ngõ ra A2, A1, A0 về mức thụ động (mức 1)'], 'Hình 3.34'),
    '3.35': () => blockBox('MUX 4–1', ['X0..X3', 'A (MSB)', 'B'], ['Y'], 'Hình 3.35'),
    '3.36': () => blockBox('74LS151 (8–1)', ['I0..I7', 'S2,S1,S0', 'o:E'], ['Y', 'o:YN'], 'Hình 3.36'),
    '3.37': () => counterDiagram(['74LS151: E=GND, S2=0, S1=0, S0=0 (chọn I0)', 'I0 nối GND (0), I4..I7 nối +VCC (1)'], 'Hình 3.37'),
    '3.38': () => blockBox('DEMUX 1–4', ['X (Data)', 'A (MSB)', 'B'], ['Y0', 'Y1', 'Y2', 'Y3'], 'Hình 3.38'),
    '3.39': () => blockBox('COMPARATOR 1-bit', ['A', 'B'], ['Y1 (A>B)', 'Y2 (A=B)', 'Y3 (A<B)'], 'Hình 3.39'),
    '4.2': () => counterDiagram(['Mạch chốt RS (SR Latch) dùng 2 cổng NOR ghép chéo', 'R nối cổng trên (ngõ ra Q) ; S nối cổng dưới (ngõ ra Q\')'], 'Hình 4.2'),
    '4.5': () => flipFlop('D', false, 'Hình 4.5 (D-FF cạnh lên, PR\' & CLR\' mức thấp)'),
    '4.6': () => flipFlop('JK', true, 'Hình 4.6 (JK-FF cạnh xuống, PR\' & CLR\' mức thấp)'),
    '4.7': () => flipFlop('T', false, 'Hình 4.7 (T-FF cạnh lên, PR\' & CLR\' mức thấp)'),
    '4.8': () => counterDiagram(['2 D-FF cạnh lên (D nối Q\' → chia 2), PR=CLR=+VCC', 'Q0 nối vào CLK của FF1 (nối tiếp, Q→CLK cạnh lên = ĐẾM XUỐNG)'], 'Hình 4.8'),
    '4.9': () => counterDiagram(['2 D-FF cạnh xuống (D nối Q\' → chia 2), PR=CLR=+VCC', 'Q0 nối vào CLK của FF1 (nối tiếp, Q→CLK cạnh xuống = ĐẾM LÊN)'], 'Hình 4.9'),
    '4.10': () => counterDiagram(['3 D-FF cạnh lên (D=Q\', Q\'→CLK kế tiếp = ĐẾM LÊN)', 'NAND(Q2, Q1) → CLR\' cả 3 FF (xóa ngay khi đạt 110 = 6 → Mod-6)'], 'Hình 4.10'),
    '4.11': () => counterDiagram(['3 JK-FF cạnh xuống (J=K=1, Q→CLK kế tiếp = ĐẾM LÊN)', 'NAND(Q2, Q0) → CLR\' cả 3 FF (xóa ngay khi đạt 101 = 5 → Mod-5)'], 'Hình 4.11'),
    '4.12': () => counterDiagram(['3 JK-FF cạnh xuống (J=K=1, PR=CLR=+VCC)', 'Q0→CLK1, Q1→CLK2 (nối tiếp, cạnh xuống = ĐẾM LÊN Mod-8)'], 'Hình 4.12'),
    '4.13': () => counterDiagram(['3 JK-FF cạnh lên (J=K=1, PR=CLR=+VCC)', 'Q0→CLK1, Q1→CLK2 (nối tiếp, Q→CLK cạnh lên = ĐẾM XUỐNG Mod-8)'], 'Hình 4.13')
  };

  window.renderDiagram = function (figKey) {
    const fn = DIAGRAMS[figKey];
    return fn ? fn() : '';
  };
})();
