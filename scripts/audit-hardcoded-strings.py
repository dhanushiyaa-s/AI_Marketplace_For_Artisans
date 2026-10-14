#!/usr/bin/env python3
import os
import re
import sys
from pathlib import Path

# Directories and files to check
FRONTEND_SRC = Path(__file__).resolve().parent.parent / "frontend" / "src"

JSX_TEXT_REGEX = re.compile(r'>\s*([A-Za-z0-9][^<>{}\n]*[A-Za-z0-9])\s*<')
ATTR_REGEX = re.compile(r'(placeholder|aria-label|alt|title)=["\']([^"\'{}]*)["\']')
ALERT_TOAST_REGEX = re.compile(r'(alert|toast|error|confirm)\(["\']([^"\'{}]*)["\']')

def is_exempt(text: str) -> bool:
    t = text.strip()
    if not t or len(t) <= 1:
        return True
    if t.startswith("http") or t.startswith("/") or t.startswith("#"):
        return True
    if re.match(r'^[0-9\s.,:;!?%₹\-\+\*\/\\()]+$', t):
        return True
    # svg path, css classes, colors, symbols, icons
    if t in {"₹", "%", "•", "...", "—", "×", "+", "-", "कला", "1", "2", "3", "4", "5", "01", "02", "03", "04", "05"}:
        return True
    return False

def audit_files():
    total_findings = 0
    file_counts = {}

    for root, _, files in os.walk(FRONTEND_SRC):
        for f in files:
            if not (f.endswith(".tsx") or f.endswith(".ts")):
                continue
            if "test" in f or "vite-env" in f or "i18n" in f:
                continue

            file_path = Path(root) / f
            with open(file_path, "r", encoding="utf-8") as fp:
                lines = fp.readlines()

            file_findings = []
            for idx, line in enumerate(lines, 1):
                # Check JSX text
                for m in JSX_TEXT_REGEX.finditer(line):
                    val = m.group(1).strip()
                    if not is_exempt(val):
                        file_findings.append((idx, "JSX text", val))

                # Check attributes
                for m in ATTR_REGEX.finditer(line):
                    attr, val = m.group(1), m.group(2).strip()
                    if not is_exempt(val):
                        file_findings.append((idx, f"attr:{attr}", val))

                # Check alerts/toasts
                for m in ALERT_TOAST_REGEX.finditer(line):
                    fn, val = m.group(1), m.group(2).strip()
                    if not is_exempt(val):
                        file_findings.append((idx, f"call:{fn}", val))

            if file_findings:
                file_counts[str(file_path.relative_to(FRONTEND_SRC))] = file_findings
                total_findings += len(file_findings)

    print(f"=== FRONTEND STRING AUDIT ===")
    print(f"Total scanned files with findings: {len(file_counts)}")
    print(f"Total hardcoded string instances: {total_findings}\n")
    for fname, items in sorted(file_counts.items(), key=lambda x: -len(x[1]))[:15]:
        print(f"  {fname}: {len(items)} strings")
    return total_findings

if __name__ == "__main__":
    audit_files()
