#!/bin/bash
# Henter alt som trengs for å lage lyden på nytt. Bruk: LYD_ARB=/en/stor/mappe bash hent.sh   (cirka 12 GB, ingenting av dette legges i repoet)
# Kilder og lisenser står i ../kilder.md. Trenger uv, git, curl, ffmpeg, ar og fluidsynth.
set -e
A=${LYD_ARB:?sett LYD_ARB til en arbeidsmappe}; mkdir -p "$A"/{ned/bsb,sf2,tts,mellom,ut,tale,logg}; cd "$A"
# 1. Instrumentene: VSCO 2 Community Edition (CC0) og MuseScore_General (MIT)
[ -d ned/vsco ] || git clone --depth 1 https://github.com/sgossner/VSCO-2-CE ned/vsco
if [ ! -f sf2/usr/share/sounds/sf2/MuseScore_General_Full.sf2 ]; then
  P=https://deb.debian.org/debian/pool/main/m/musescore-general-soundfont; N=$(curl -sSf $P/ | grep -o 'musescore-general-soundfont-lossless_[^"]*_all.deb' | tail -1)
  curl -sSf -o ned/sf.deb "$P/$N"; (cd ned && ar x sf.deb && tar -C ../sf2 -xf data.tar.*)
fi
# 2. Lydeffektene fra BigSoundBank (CC0), én om gangen
for i in 0019 0021 0155 0194 0203 0206 0237 0246 0247 0248 0249 0359 0378 0581 0775 0792 0796 1023 1137 1266 1299 1306 1483 1500 1519 1521 1539 1588 1643 1771 1776 1797 1799 1807 1808 2213 2531 2844 2890 2955; do
  [ -s ned/bsb/$i.ogg ] || { curl -sSf -A lyd-kilder/1.0 -o ned/bsb/$i.ogg "https://bigsoundbank.com/UPLOAD/ogg/$i.ogg"; sleep 1; }
done
# 3. Python for musikk og effekter
[ -d venv ] || { uv venv venv; uv pip install --python venv/bin/python numpy scipy soundfile pyloudnorm pedalboard mido librosa; }
# 4. Stemmen: Chatterbox Multilingual v3 (MIT) og norsk talegjenkjenning til kontroll (nb-whisper-medium, Apache 2.0)
if [ ! -d tts/venv ]; then
  uv venv --python 3.11 tts/venv; uv pip install --python tts/venv/bin/python --index https://download.pytorch.org/whl/cpu torch==2.6.0 torchaudio==2.6.0; uv pip install --python tts/venv/bin/python chatterbox-tts==0.1.7 faster-whisper 'setuptools<81'
fi
H=https://huggingface.co; mkdir -p tts/cb tts/nbw
for f in conds.pt s3gen.pt t3_mtl23ls_v3.safetensors ve.pt grapheme_mtl_merged_expanded_v1.json Cangjie5_TC.json; do [ -s tts/cb/$f ] || curl -sSfL -o tts/cb/$f $H/ResembleAI/chatterbox/resolve/main/$f; done
[ -s tts/nbw/model.bin ] || tts/venv/bin/ct2-transformers-converter --model NbAiLab/nb-whisper-medium --output_dir tts/nbw --force --copy_files tokenizer.json preprocessor_config.json --quantization int8
tts/venv/bin/python -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8', download_root='tts/ws')"  # den svake lytteren i kryssjekk.py (MIT)
cat <<T
Klart. Lag lyden slik (L er mappa lyd/lag):
  LYD_ARB=$A venv/bin/python L/musikk.py ; … L/stikk.py ; … L/effekter.py      musikk, fanfarer og effekter
  LYD_ARB=$A tts/venv/bin/python L/stemme.py 2 ; … tts/venv/bin/python L/kryssjekk.py ; … venv/bin/python L/velg_stemme.py   replikkene
  LYD_ARB=$A venv/bin/python L/pakk.py                                          mp3-filene, lyd.json og F i public/lyd.js
T
