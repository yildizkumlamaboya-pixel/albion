#!/bin/bash
# Gercek Android'de kurup ekranlari gezer. Cokme, betik hatasi ya da gelmeyen canli veri varsa testi dusurur.
mkdir -p shots; adb wait-for-device; adb install -r out/Kervan.apk || exit 1
adb logcat -c; python3 tools/smoke.py; R=$?
adb logcat -d > shots/log.txt; grep -E "Kervan|AndroidRuntime" shots/log.txt | tail -40
exit $R
