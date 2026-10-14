import os
import re
from pathlib import Path

SRC = Path('frontend/src')
JSX_TEXT_REGEX = re.compile(r'>\s*([A-Za-z0-9][^<>{}\n]*[A-Za-z0-9])\s*<')
ATTR_REGEX = re.compile(r'(placeholder|aria-label|alt|title)=["\']([^"\'{}]*)["\']')
ALERT_TOAST_REGEX = re.compile(r'(alert|toast|error|confirm)\(["\']([^"\'{}]*)["\']')

def is_exempt(text: str) -> bool:
    t = text.strip()
    if not t or len(t) <= 1:
        return True
    if t.startswith('http') or t.startswith('/') or t.startswith('#'):
        return True
    if re.match(r'^[0-9\s.,:;!?%₹\-\+\*\/\\()]+$', t):
        return True
    if t in {'₹', '%', '•', '...', '—', '×', '+', '-', 'कला', '1', '2', '3', '4', '5', '01', '02', '03', '04', '05'}:
        return True
    return False

for f in sorted(SRC.rglob('*.tsx')):
    if 'test' in f.name or 'i18n' in f.name:
        continue
    lines = f.read_text(encoding='utf-8').splitlines()
    findings = []
    for idx, line in enumerate(lines, 1):
        for m in JSX_TEXT_REGEX.finditer(line):
            val = m.group(1).strip()
            if not is_exempt(val):
                findings.append((idx, 'JSX', val))
        for m in ATTR_REGEX.finditer(line):
            attr, val = m.group(1), m.group(2).strip()
            if not is_exempt(val):
                findings.append((idx, attr, val))
        for m in ALERT_TOAST_REGEX.finditer(line):
            fn, val = m.group(1), m.group(2).strip()
            if not is_exempt(val):
                findings.append((idx, fn, val))
    if findings:
        print(f"=== {f.relative_to(SRC)}: {len(findings)} ===")
        for idx, typ, val in findings:
            print(f"   L{idx} [{typ}] {val}")
