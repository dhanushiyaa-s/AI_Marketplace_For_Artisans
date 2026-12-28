/**
 * KalaKrit Dataset Import & Deduplication Script
 *
 * Reads the 3 Excel files from datasets/, normalizes & deduplicates products
 * by normalized title + category, assigns productCodes (KK001, KK002, ...),
 * and stores sourceId + sourceFile for lineage.
 *
 * Usage: npx tsx backend/scripts/import-dataset.ts [--dry-run]
 *
 * Outputs: datasets/import-report.json and datasets/deduplication-report.csv
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../');
const DATASETS_DIR = path.join(ROOT, 'datasets');
const DRY_RUN = process.argv.includes('--dry-run');

// ─── Types ──────────────────────────────────────────────────────────────────

interface RawProduct {
  sourceId: string;
  sourceFile: string;
  name: string;
  category: string;
  craftTradition: string;
  region: string;
  material: string;
  price: number;
  description: string;
  imageUrl?: string;
}

interface DedupedProduct extends RawProduct {
  productCode: string;
  normalizedKey: string;
  conflicts: string[]; // other sourceIds that mapped to the same key
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function normalize(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupKey(name: string, category: string): string {
  return `${normalize(name)}|${normalize(category)}`;
}

function padCode(n: number): string {
  return `KK${String(n).padStart(3, '0')}`;
}

// ─── Excel parsing (pure Node, no openpyxl) ──────────────────────────────────
// We use a simple XML reader since we can't npm install xlsx in this context.
// Actually we'll use a TypeScript approach: spawn python for parsing.

async function parseExcel(filePath: string, label: string): Promise<RawProduct[]> {
  const { execSync, spawnSync } = await import('child_process');
  const os = await import('os');
  // Write python script to a temp file to avoid shell escaping issues
  const script = [
    'import openpyxl, json, sys',
    `wb = openpyxl.load_workbook(r'${filePath.replace(/\\/g, '\\\\')}')`,
    'ws = wb.active',
    "headers = [str(c.value).strip() if c.value else '' for c in ws[1]]",
    'rows = []',
    'for row in ws.iter_rows(min_row=2, values_only=True):',
    '    if not any(row): continue',
    "    r = {headers[i]: (str(row[i]).strip() if row[i] is not None else '') for i in range(len(headers))}",
    '    rows.append(r)',
    'print(json.dumps(rows))',
  ].join('\n');

  const tmpScript = path.join(os.tmpdir(), `parse_excel_${Date.now()}.py`);
  fs.writeFileSync(tmpScript, script, 'utf8');

  let result: string;
  try {
    const proc = spawnSync('python', [tmpScript], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 1024 * 1024 * 10,
    });
    if (proc.error) throw proc.error;
    if (proc.status !== 0) throw new Error(proc.stderr || 'python failed');
    result = proc.stdout;
  } finally {
    fs.rmSync(tmpScript, { force: true });
  }

  const rawRows: Record<string, string>[] = JSON.parse(result.trim());

  return rawRows
    .filter((r) => r['Product ID'] || r['Product name'] || r['Product Name'])
    .map((r) => ({
      sourceId: r['Product ID'] || '',
      sourceFile: label,
      name: r['Product Name'] || r['Product name'] || '',
      category: r['Category'] || '',
      craftTradition: r['Craft Tradition'] || '',
      region: r['Region'] || '',
      material: r['Material'] || '',
      price: parseFloat(r['Price']) || 0,
      description: r['Description'] || '',
      imageUrl: r['Image URL'] || undefined,
    }));
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🔍 KalaKrit Dataset Import & Deduplication${DRY_RUN ? ' [DRY RUN]' : ''}\n`);

  const datasetFiles = [
    { path: path.join(DATASETS_DIR, 'Book1.xlsx'), label: 'Book1.xlsx' },
    {
      path: path.join(DATASETS_DIR, 'KalaKrit_Curated_Marketplace_Product_Dataset.xlsx'),
      label: 'KalaKrit_Curated_Marketplace_Product_Dataset.xlsx',
    },
    {
      path: path.join(DATASETS_DIR, 'KalaKrit_Product_Dataset.xlsx'),
      label: 'KalaKrit_Product_Dataset.xlsx',
    },
  ];

  // 1. Parse all files
  const allRaw: RawProduct[] = [];
  for (const ds of datasetFiles) {
    const rows = await parseExcel(ds.path, ds.label);
    console.log(`  📄 ${ds.label}: ${rows.length} rows`);
    allRaw.push(...rows);
  }
  console.log(`\n  Total raw rows: ${allRaw.length}`);

  // 2. Deduplicate by normalized title + category
  const keyToProducts = new Map<string, RawProduct[]>();
  for (const p of allRaw) {
    const key = dedupKey(p.name, p.category);
    if (!keyToProducts.has(key)) keyToProducts.set(key, []);
    keyToProducts.get(key)!.push(p);
  }

  const deduped: DedupedProduct[] = [];
  const conflicts: Array<{ key: string; sources: string[] }> = [];
  let codeCounter = 1;

  for (const [key, products] of keyToProducts) {
    if (products.length > 1) {
      conflicts.push({
        key,
        sources: products.map((p) => `${p.sourceId}@${p.sourceFile}`),
      });
    }
    // Pick the most complete product (prefer highest description length)
    const winner = products.reduce((best, cur) =>
      cur.description.length > best.description.length ? cur : best,
    );
    deduped.push({
      ...winner,
      productCode: padCode(codeCounter++),
      normalizedKey: key,
      conflicts: products.length > 1 ? products.map((p) => p.sourceId).filter((id) => id !== winner.sourceId) : [],
    });
  }

  console.log(`  Unique products after deduplication: ${deduped.length}`);
  console.log(`  Conflicts found: ${conflicts.length}`);

  // 3. Write deduplication CSV report
  const csvLines = [
    'productCode,name,category,sourceId,sourceFile,conflictsWith,description',
    ...deduped.map((p) =>
      [
        p.productCode,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.category.replace(/"/g, '""')}"`,
        p.sourceId,
        p.sourceFile,
        `"${p.conflicts.join('; ')}"`,
        `"${p.description.substring(0, 100).replace(/"/g, '""')}"`,
      ].join(','),
    ),
  ];
  const csvPath = path.join(DATASETS_DIR, 'deduplication-report.csv');
  fs.writeFileSync(csvPath, csvLines.join('\n'), 'utf8');
  console.log(`\n  📊 Deduplication report written to: datasets/deduplication-report.csv`);

  // 4. Write JSON import manifest
  const report = {
    generatedAt: new Date().toISOString(),
    dryRun: DRY_RUN,
    summary: {
      totalRawRows: allRaw.length,
      uniqueProducts: deduped.length,
      conflictsFound: conflicts.length,
      byFile: datasetFiles.map((ds) => ({
        file: ds.label,
        rows: allRaw.filter((p) => p.sourceFile === ds.label).length,
      })),
    },
    conflicts,
    products: deduped.map((p) => ({
      productCode: p.productCode,
      sourceId: p.sourceId,
      sourceFile: p.sourceFile,
      name: p.name,
      category: p.category,
      craftTradition: p.craftTradition,
      region: p.region,
      material: p.material,
      price: p.price,
      conflicts: p.conflicts,
    })),
  };

  const reportPath = path.join(DATASETS_DIR, 'import-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`  📋 Import manifest written to: datasets/import-report.json`);

  // 5. Print conflict details
  if (conflicts.length > 0) {
    console.log('\n  ⚠️  Conflicts (same title+category from multiple sources):');
    for (const c of conflicts) {
      console.log(`    "${c.key.split('|')[0]}" — ${c.sources.join(', ')}`);
    }
  }

  console.log('\n  ✅ Dataset deduplication complete.');
  console.log(
    `     ${deduped.length} unique products ready for import (codes ${padCode(1)} → ${padCode(deduped.length)})`,
  );
}

main().catch(console.error);
