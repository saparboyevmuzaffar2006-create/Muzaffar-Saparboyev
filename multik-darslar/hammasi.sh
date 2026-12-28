#!/bin/sh
# hammasi.sh 1.2 1.3 ... → darslarni navbat bilan yig‘adi
cd "$(dirname "$0")"; for d in "$@"; do echo "== $d $(date +%T)"; ./yig.sh $d || echo "XATO $d"; done; echo TAMOM $(date +%T)
