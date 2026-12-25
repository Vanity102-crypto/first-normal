#!/usr/bin/env bash
# bash publish.sh "what changed"      sends fn/ to main. it is live about two minutes later
set -e; cd /fnw/fn; git add -A; git diff --cached --quiet || git commit -qm "${1:-Update}"; git fetch -q; git push -q origin HEAD:main; git log --oneline -1
