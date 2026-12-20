/* Мінімальний .docx без бібліотек: ZIP без стиснення + document.xml. Працює в браузері, нічого не надсилає. */
const makeDocx = blocks => {
  const enc = new TextEncoder(), x = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const run = (t, b) => t.split('\n').map((l, i) => `<w:r><w:rPr>${b ? '<w:b/>' : ''}</w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${x(l)}</w:t></w:r>`).join('');
  const par = k => `<w:p><w:pPr>${k.keep ? '<w:keepNext/>' : ''}${k.pb ? '<w:pageBreakBefore/>' : ''}<w:spacing w:after="${k.a === 'r' ? 60 : 120}"/>${k.a === 'r' ? '<w:ind w:left="4250"/>' : k.a === 'c' ? '' : '<w:ind w:firstLine="' + (k.n ? 0 : 567) + '"/>'}<w:jc w:val="${{r: 'left', c: 'center'}[k.a] || (k.n ? 'left' : 'both')}"/></w:pPr>${(k.h ? run(k.h.endsWith('\n') ? k.h : k.h + ' ', 1) : '') + run(k.t, k.b)}</w:p>`;
  const ns = 'http://schemas.openxmlformats.org/', W = ns + 'wordprocessingml/2006/main';
  const files = {
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="r1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="r1" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'word/styles.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="uk-UA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`,
    'word/document.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${W}"><w:body>${blocks.map(par).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`
  };
  const T = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = d => { let c = ~0; for (const v of d) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const out = [], cen = []; let off = 0;
  const le = (...p) => { const b = []; for (const [v, n] of p) for (let i = 0; i < n; i++) b.push(Math.floor(v / 256 ** i) % 256); return new Uint8Array(b); };
  for (const [name, txt] of Object.entries(files)) {
    const n = enc.encode(name), d = enc.encode(txt), c = crc(d), mid = [[20, 2], [2048, 2], [0, 2], [0, 2], [33, 2], [c, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
    const h = le([0x04034b50, 4], ...mid);
    out.push(h, n, d); cen.push(le([0x02014b50, 4], [20, 2], ...mid, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), n); off += h.length + n.length + d.length;
  }
  const size = cen.reduce((s, b) => s + b.length, 0), N = Object.keys(files).length;
  return new Blob([...out, ...cen, le([0x06054b50, 4], [0, 2], [0, 2], [N, 2], [N, 2], [size, 4], [off, 4], [0, 2])], {type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
};
