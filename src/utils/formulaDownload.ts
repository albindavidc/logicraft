import JSZip from 'jszip';
import katex from 'katex';
import type { FormulaSheet, ReferenceTable } from '../data/formulas';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tableToMarkdown(table: ReferenceTable): string {
  const lines = [
    `### ${table.title}`,
    '',
    `| ${table.headers.join(' | ')} |`,
    `| ${table.headers.map(() => '---').join(' | ')} |`,
    ...table.rows.map((r) => `| ${r.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`),
  ];
  if (table.caption) lines.push('', `*${table.caption}*`);
  return lines.join('\n');
}

export function formatSheetMarkdown(sheet: FormulaSheet): string {
  const lines: string[] = [
    `# ${String(sheet.number).padStart(2, '0')}. ${sheet.title}`,
  ];
  if (sheet.subtitle) lines.push(`*${sheet.subtitle}*`);
  lines.push('', `Category: ${sheet.category}`);

  if (sheet.formulas.length > 0) {
    lines.push(
      '',
      '| # | Concept | Formula | Notes / Example |',
      '|---|---|---|---|'
    );
    sheet.formulas.forEach((f, idx) => {
      const details = [f.note, f.example].filter(Boolean).join(' · ') || '—';
      lines.push(
        `| ${idx + 1} | ${f.concept} | \`${f.copyText.replace(/\|/g, '\\|')}\` | ${details.replace(/\|/g, '\\|')} |`
      );
    });
  }

  if (sheet.tables && sheet.tables.length > 0) {
    for (const table of sheet.tables) {
      lines.push('', tableToMarkdown(table));
    }
  }

  if (sheet.sections && sheet.sections.length > 0) {
    for (const sec of sheet.sections) {
      lines.push('', `### ${sec.code ? `${sec.code} ` : ''}${sec.title}`);
      if (sec.description) lines.push(sec.description);
      if (sec.bullets && sec.bullets.length > 0) {
        sec.bullets.forEach((b) => lines.push(`- ${b}`));
      }
      if (sec.table) {
        lines.push('', tableToMarkdown(sec.table));
      }
      if (sec.steps && sec.steps.length > 0) {
        lines.push('');
        sec.steps.forEach((st) => {
          const prefix = st.label ? `**${st.label}** ` : '';
          lines.push(`- ${prefix}${st.text || ''}${st.latex ? ` \`${st.latex}\`` : ''}`);
        });
      }
      if (sec.warning) lines.push('', `> **Note:** ${sec.warning}`);
    }
  }

  if (sheet.tips && sheet.tips.length > 0) {
    lines.push('', '## Tips');
    for (const tip of sheet.tips) lines.push(`- ${tip}`);
  }

  if (sheet.commonMistakes && sheet.commonMistakes.length > 0) {
    lines.push('', '## Common Mistakes');
    for (const m of sheet.commonMistakes) lines.push(`- ${m}`);
  }

  return lines.join('\n') + '\n';
}

export function formatCategoryMarkdown(categoryName: string, sheets: FormulaSheet[]): string {
  const header = [
    `# LogiCraft — ${categoryName} Formula Cheat Sheet`,
    '',
    `Total topics: ${sheets.length} · Total quick formulas: ${sheets.reduce((s, sh) => s + sh.formulas.length, 0)}`,
    '',
    '---',
    '',
  ].join('\n');

  return header + sheets.map((s) => formatSheetMarkdown(s)).join('\n---\n\n');
}

const PRINT_BORDER_CYCLE = ['#2563EB', '#059669', '#7C3AED', '#EA580C'];

function renderKatexSafe(latex: string): string {
  try {
    return katex.renderToString(latex, {
      displayMode: false,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return escapeHtml(latex);
  }
}

function renderTableHtml(table: ReferenceTable): string {
  const head = table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const body = table.rows
    .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
    .join('');
  return `
    <div class="ref-table-wrap">
      <h3>${escapeHtml(table.title)}</h3>
      <table class="ref-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
      ${table.caption ? `<p class="caption">${escapeHtml(table.caption)}</p>` : ''}
    </div>
  `;
}

function renderSheetSectionHtml(sheet: FormulaSheet): string {
  const cardsHtml =
    sheet.formulas.length > 0
      ? `<div class="grid">${sheet.formulas
          .map((f, idx) => {
            const color = PRINT_BORDER_CYCLE[idx % PRINT_BORDER_CYCLE.length];
            const mathHtml = renderKatexSafe(f.latex);
            return `
              <div class="card" style="border-color: ${color};">
                <div class="card-head">
                  <span class="num" style="background:${color};">${idx + 1}</span>
                  <span class="concept">${escapeHtml(f.concept)}</span>
                </div>
                ${f.note ? `<div class="note">${escapeHtml(f.note)}</div>` : ''}
                ${f.example ? `<div class="example">${escapeHtml(f.example)}</div>` : ''}
                <div class="eq-box" style="border-color:${color}66;">${mathHtml}</div>
              </div>
            `;
          })
          .join('')}</div>`
      : '';

  const tablesHtml = (sheet.tables || []).map(renderTableHtml).join('');

  const sectionsHtml =
    sheet.sections && sheet.sections.length > 0
      ? `<div class="sections-grid">${sheet.sections
          .map((sec, idx) => {
            const color = PRINT_BORDER_CYCLE[idx % PRINT_BORDER_CYCLE.length];
            return `
              <div class="sec-card" style="border-color:${color}88;">
                <h4>${sec.code ? `<span class="sec-code" style="color:${color};">${escapeHtml(sec.code)}</span> ` : ''}${escapeHtml(sec.title)}</h4>
                ${sec.description ? `<p class="sec-desc">${escapeHtml(sec.description)}</p>` : ''}
                ${sec.bullets ? `<ul class="sec-list">${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
                ${sec.table ? renderTableHtml(sec.table) : ''}
                ${sec.steps ? sec.steps.map((st) => `<div class="step">${st.label ? `<span class="step-lbl">${escapeHtml(st.label)}</span>` : ''}${st.text ? `<span>${escapeHtml(st.text)}</span>` : ''}${st.latex ? renderKatexSafe(st.latex) : ''}</div>`).join('') : ''}
                ${sec.warning ? `<div class="warn">${escapeHtml(sec.warning)}</div>` : ''}
              </div>
            `;
          })
          .join('')}</div>`
      : '';

  const tipsHtml =
    sheet.tips && sheet.tips.length > 0
      ? `<div class="tips"><strong>Tips:</strong><ul>${sheet.tips
          .map((t) => `<li>${escapeHtml(t)}</li>`)
          .join('')}</ul></div>`
      : '';

  const mistakesHtml =
    sheet.commonMistakes && sheet.commonMistakes.length > 0
      ? `<div class="mistakes"><strong>Common Mistakes:</strong><ul>${sheet.commonMistakes
          .map((m) => `<li>${escapeHtml(m)}</li>`)
          .join('')}</ul></div>`
      : '';

  return `
    <section class="sheet">
      <header class="sheet-header">
        <h1>${String(sheet.number).padStart(2, '0')}. ${escapeHtml(sheet.title)}</h1>
        ${sheet.subtitle ? `<p class="subtitle">${escapeHtml(sheet.subtitle)}</p>` : ''}
      </header>
      ${cardsHtml}
      ${sectionsHtml}
      ${tablesHtml}
      ${tipsHtml}
      ${mistakesHtml}
    </section>
  `;
}

export function buildPrintableHtml(title: string, sheets: FormulaSheet[]): string {
  const body = sheets.map(renderSheetSectionHtml).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — LogiCraft Formula Cheat Sheet</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.17.0/dist/katex.min.css" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #0f172a; }
    .toolbar { max-width: 980px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #0f172a; color: #f8fafc; border-radius: 10px; font-size: 13px; }
    .toolbar button { background: #00d4ff; color: #0f172a; border: 0; border-radius: 6px; padding: 6px 12px; font-weight: 600; cursor: pointer; }
    .sheet { max-width: 980px; margin: 0 auto 28px; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; page-break-after: always; }
    .sheet:last-child { page-break-after: auto; }
    .sheet-header { text-align: center; margin-bottom: 16px; }
    .sheet-header h1 { margin: 0; font-size: 22px; color: #1e3a8a; }
    .subtitle { display: inline-block; margin: 8px 0 0; padding: 4px 14px; background: #fef9c3; border: 1px solid #eab308; border-radius: 6px; font-size: 12px; font-weight: 600; color: #1e293b; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
    .card { border: 1.5px solid #2563eb; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; background: #fff; break-inside: avoid; }
    .card-head { display: flex; align-items: flex-start; gap: 6px; }
    .num { flex-shrink: 0; width: 20px; height: 20px; border-radius: 999px; color: #fff; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
    .concept { font-size: 11.5px; font-weight: 700; line-height: 1.25; }
    .note { font-size: 10px; color: #475569; }
    .example { font-size: 10px; color: #1e3a8a; background: #eff6ff; padding: 3px 6px; border-radius: 4px; }
    .eq-box { margin-top: auto; padding: 6px; border: 1.2px solid #cbd5e1; border-radius: 7px; background: #f8fafc; text-align: center; font-size: 11px; overflow-x: auto; }
    .sections-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
    .sec-card { border: 1.2px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; break-inside: avoid; }
    .sec-card h4 { margin: 0 0 6px; font-size: 13px; color: #0f172a; }
    .sec-code { font-family: monospace; font-size: 11px; }
    .sec-desc { margin: 0 0 6px; font-size: 11px; color: #475569; }
    .sec-list { margin: 0 0 6px; padding-left: 16px; font-size: 11px; color: #334155; }
    .step { margin-top: 4px; padding: 5px 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 11px; display: flex; flex-direction: column; gap: 2px; }
    .step-lbl { font-size: 10px; color: #64748b; font-weight: 600; }
    .warn { margin-top: 6px; padding: 5px 8px; background: #fffbeb; border: 1px solid #f59e0b; border-radius: 6px; font-size: 10.5px; color: #92400e; }
    .ref-table-wrap { margin-top: 10px; break-inside: avoid; }
    .ref-table-wrap h3 { margin: 0 0 6px; font-size: 13px; color: #1e293b; }
    .ref-table { width: 100%; border-collapse: collapse; font-size: 11px; }
    .ref-table th, .ref-table td { border: 1px solid #cbd5e1; padding: 4px 7px; text-align: left; }
    .ref-table th { background: #f1f5f9; font-weight: 600; }
    .caption { font-size: 10px; color: #64748b; margin: 4px 0 0; }
    .tips { margin-top: 12px; padding: 10px 14px; border: 1.5px dashed #3b82f6; border-radius: 10px; background: #eff6ff; font-size: 11.5px; color: #1e3a8a; }
    .mistakes { margin-top: 8px; padding: 10px 14px; border: 1.5px dashed #f43f5e; border-radius: 10px; background: #fff1f2; font-size: 11.5px; color: #9f1239; }
    .tips ul, .mistakes ul { margin: 4px 0 0; padding-left: 18px; }
    @media print { body { padding: 0; background: #fff; } .toolbar { display: none; } .sheet { border: 0; border-radius: 0; margin: 0; padding: 10px; max-width: none; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${escapeHtml(title)}</strong> — Ready to print or save as PDF</span>
    <button onclick="window.print()">Print / Save PDF</button>
  </div>
  ${body}
</body>
</html>`;
}

async function generateSummaryPngBlob(sheet: FormulaSheet): Promise<Blob> {
  const width = 1200;
  const items =
    sheet.formulas.length > 0
      ? sheet.formulas.map((f) => ({ left: f.concept, right: f.copyText }))
      : (sheet.sections || []).slice(0, 12).map((s) => ({
          left: `${s.code ? `${s.code} ` : ''}${s.title}`,
          right: s.bullets?.[0] || s.description || '',
        }));
  if (items.length === 0 && sheet.tables?.[0]) {
    sheet.tables[0].rows.slice(0, 16).forEach((r) => {
      items.push({ left: r[0], right: r.slice(1, 3).join(' · ') });
    });
  }

  const rowHeight = 82;
  const headerH = 156;
  const footerH = 72;
  const height = Math.max(480, headerH + items.length * rowHeight + footerH);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Blob([formatSheetMarkdown(sheet)], { type: 'text/plain;charset=utf-8' });
  }

  ctx.fillStyle = '#0D0F14';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#00D4FF';
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.fillText(`${String(sheet.number).padStart(2, '0')}. ${sheet.title}`, 52, 72);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText((sheet.subtitle || sheet.category).slice(0, 88), 52, 110);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 134);
  ctx.lineTo(width - 52, 134);
  ctx.stroke();

  items.forEach((item, idx) => {
    const y = headerH + idx * rowHeight;
    const accent = PRINT_BORDER_CYCLE[idx % PRINT_BORDER_CYCLE.length];

    ctx.fillStyle = '#131720';
    ctx.fillRect(52, y + 8, width - 104, rowHeight - 16);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(52, y + 8, width - 104, rowHeight - 16);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(88, y + rowHeight / 2, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), 88, y + rowHeight / 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(item.left.slice(0, 42), 120, y + rowHeight / 2);

    ctx.fillStyle = '#00D4FF';
    ctx.font = '18px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(item.right.slice(0, 52), width - 74, y + rowHeight / 2);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('LogiCraft · Aptitude Formula Cheat Sheet', 52, height - 30);

  return new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob([], { type: 'image/png' })), 'image/png');
  });
}

async function fetchPosterBlob(sheet: FormulaSheet): Promise<{ blob: Blob; ext: string }> {
  if (sheet.posterUrl) {
    const res = await fetch(sheet.posterUrl);
    if (!res.ok) throw new Error('Poster fetch failed');
    const blob = await res.blob();
    const ext = sheet.posterUrl.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
    return { blob, ext };
  }
  const blob = await generateSummaryPngBlob(sheet);
  return { blob, ext: 'png' };
}

export async function downloadTopicPoster(sheet: FormulaSheet): Promise<void> {
  const { blob, ext } = await fetchPosterBlob(sheet);
  const name = `${String(sheet.number).padStart(2, '0')}-${slugify(sheet.title)}-formulas.${ext}`;
  triggerDownload(blob, name);
}

export function downloadTopicMarkdown(sheet: FormulaSheet): void {
  const md = formatSheetMarkdown(sheet);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const name = `${String(sheet.number).padStart(2, '0')}-${slugify(sheet.title)}-formulas.md`;
  triggerDownload(blob, name);
}

export function downloadTopicPrintableHtml(sheet: FormulaSheet): void {
  const html = buildPrintableHtml(`${sheet.number}. ${sheet.title}`, [sheet]);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const name = `${String(sheet.number).padStart(2, '0')}-${slugify(sheet.title)}-printable.html`;
  triggerDownload(blob, name);
}

export function downloadCategoryMarkdown(categoryName: string, sheets: FormulaSheet[]): void {
  const md = formatCategoryMarkdown(categoryName, sheets);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, `logicraft-${slugify(categoryName)}-formulas.md`);
}

export function downloadCategoryPrintableHtml(categoryName: string, sheets: FormulaSheet[]): void {
  const html = buildPrintableHtml(categoryName, sheets);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, `logicraft-${slugify(categoryName)}-printable.html`);
}

export async function downloadCategoryZip(
  categoryName: string,
  sheets: FormulaSheet[]
): Promise<void> {
  const zip = new JSZip();
  const postersFolder = zip.folder('posters');

  for (const sheet of sheets) {
    try {
      const { blob, ext } = await fetchPosterBlob(sheet);
      postersFolder?.file(
        `${String(sheet.number).padStart(2, '0')}-${slugify(sheet.title)}.${ext}`,
        blob
      );
    } catch {
      // Continue zipping remaining sheets even if one image fails
    }
  }

  zip.file(
    `${slugify(categoryName)}-formulas.md`,
    formatCategoryMarkdown(categoryName, sheets)
  );
  zip.file(
    `${slugify(categoryName)}-printable.html`,
    buildPrintableHtml(categoryName, sheets)
  );

  const content = await zip.generateAsync({ type: 'blob' });
  triggerDownload(content, `logicraft-${slugify(categoryName)}-formula-pack.zip`);
}
