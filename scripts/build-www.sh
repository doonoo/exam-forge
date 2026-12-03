#!/usr/bin/env sh
# Copies the website into www/ so Capacitor can package it into the Android app.
set -e
cd "$(dirname "$0")/.."
command -v python3 >/dev/null && python3 scripts/build-exam.py
rm -rf www && mkdir www
cp -r index.html exams.js manifest.webmanifest sw.js assets exams www/
echo "www/ ready"
