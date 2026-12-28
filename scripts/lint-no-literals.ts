import fs from 'fs';
import path from 'path';

interface Violation {
  file: string;
  line: number;
  pattern: string;
  match: string;
}

// Patterns that indicate hardcoded rates, taxes, or shipping values outside Settings
const FORBIDDEN_PATTERNS = [
  {
    regex: /(?:gst|tax|vat)Rate\s*[:=]\s*0\.\d+|\bgst\s*[:=]\s*0\.\d+|(?:tax|gst)\s*\*\s*0\.\d+|\b(?:subtotal|amount|price)\s*\*\s*0\.05\b/,
    description: 'Hardcoded GST/tax rate literal (e.g. 0.05, 0.18) outside Settings'
  },
  {
    regex: /\bshippingFlatInr:\s*\d+|\bshippingFreeThresholdInr:\s*\d+|\bshipping\s*=\s*100\b|\bshippingFlat\s*=\s*\d+/,
    description: 'Hardcoded shipping rate/threshold literal outside Settings'
  },
  {
    regex: /\blabourRateInr:\s*150\b|\bLABOUR_RATE_INR:\s*float\s*=\s*150|\blabourRate\s*=\s*150\b/,
    description: 'Hardcoded labour wage rate (150) outside Settings'
  },
  {
    regex: /['"]gemini-[^'"]*-latest['"]/,
    description: 'Forbidden unpinned Gemini "-latest" model alias'
  }
];

// Whitelisted files where default database schema or seed definitions reside
const WHITELIST_FILES = [
  'settings.service.ts',       // Declares DEFAULT_SETTINGS fallbacks for initial DB seeding
  'seed-settings.ts',          // Database seed script
  'seed-dataset-products.ts',  // Product catalog seed script
  'prisma',                    // Prisma schema / migrations
  'tests',                     // Unit & integration tests
  'test_',                     // Python tests
  '.spec.',                    // Specs
  '.test.',                    // Unit tests
  'datasets',                  // Raw dataset files
  'eval'                       // Evaluation benchmarks
];

function isWhitelisted(filePath: string): boolean {
  const norm = filePath.replace(/\\/g, '/');
  return WHITELIST_FILES.some((w) => norm.includes(w));
}

function walkDir(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'dist', '__pycache__', 'coverage', '.pytest_cache'].includes(entry.name)) {
        walkDir(fullPath, fileList);
      }
    } else if (entry.isFile()) {
      if (/\.(ts|tsx|py)$/.test(entry.name)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

function runLint(): void {
  console.log('============================================================');
  console.log('=== COMPREHENSIVE ZERO-LITERALS REPOSITORY LINT SCANNER ===');
  console.log('============================================================');
  
  const repoRoot = path.resolve(__dirname, '..');
  const targetDirs = [
    path.join(repoRoot, 'frontend', 'src'),
    path.join(repoRoot, 'backend', 'src'),
    path.join(repoRoot, 'ai-service', 'app')
  ];

  const allFiles: string[] = [];
  for (const dir of targetDirs) {
    walkDir(dir, allFiles);
  }

  const eligibleFiles = allFiles.filter((f) => !isWhitelisted(f));
  console.log(`Scanned ${allFiles.length} source files across frontend/src, backend/src, and ai-service/app.`);
  console.log(`Audited ${eligibleFiles.length} production code files (excluding tests, seeds, and schema migrations).\n`);

  const violations: Violation[] = [];

  for (const filePath of eligibleFiles) {
    const relativePath = path.relative(repoRoot, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((lineText, idx) => {
      const trimmed = lineText.trim();
      // Skip comments
      if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
        return;
      }

      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.regex.test(trimmed)) {
          violations.push({
            file: relativePath,
            line: idx + 1,
            pattern: rule.description,
            match: trimmed
          });
        }
      }
    });
  }

  if (violations.length > 0) {
    console.error(`❌ LINT FAILED: Found ${violations.length} forbidden hardcoded literal(s):\n`);
    violations.forEach((v) => {
      console.error(`  [FAIL] ${v.file}:${v.line}`);
      console.error(`         Rule:    ${v.pattern}`);
      console.error(`         Snippet: ${v.match}\n`);
    });
    process.exit(1);
  } else {
    console.log(`✅ LINT PASSED: Zero forbidden financial, tax, wage, or model literals found across all ${eligibleFiles.length} files.`);
    process.exit(0);
  }
}

runLint();
