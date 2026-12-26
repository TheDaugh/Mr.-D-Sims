#!/bin/sh
# Builds the student quiz and the key into the unit folder.
set -e; cd "$(dirname "$0")"
for m in false true; do echo "\\key$m" > mode.tex; pdflatex -interaction=nonstopmode quiz.tex >/dev/null; [ $m = true ] && cp quiz.pdf ../../unit-5-quiz-1-key.pdf || cp quiz.pdf ../../unit-5-quiz-1.pdf; done
rm -f quiz.aux quiz.log quiz.pdf mode.tex
