#!/bin/sh
# Builds the Unit 5 Day 4 and Day 6 practice files into ../../day-04-practice and ../../day-06-practice.
# Needs node with the docx package (NODE_PATH), python3 with matplotlib, and LibreOffice for the PDFs.
set -e
cd "$(dirname "$0")"
python3 figs.py
for d in 04 06; do
  out="../../day-$d-practice"; mkdir -p "$out"
  (cd "day-$d" && for m in sheet setb slips key run; do node make.js $m; done)
  for f in day-$d/*.docx; do b=$(basename "$f"); mv "$f" "$out/unit5-$(echo "$b" | sed 's/^day-/day/')"; done
  (cd "$out" && soffice --headless --convert-to pdf unit5-day$d-*.docx >/dev/null 2>&1)
done
