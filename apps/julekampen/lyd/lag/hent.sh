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
for i in 0019 0021 0043 0155 0170 0185 0194 0197 0203 0206 0227 0236 0237 0241 0246 0247 0248 0249 0306 0359 0378 0495 0508 0576 0581 0585 0597 0682 0721 0775 0778 0784 0792 0796 0806 0817 0941 1023 1031 1074 1095 1104 1114 1137 1242 1266 1299 1300 1306 1338 1483 1500 1519 1520 1521 1529 1539 1588 1594 1595 1643 1658 1709 1717 1719 1721 1771 1776 1797 1799 1807 1808 1856 1857 1858 1881 1895 1901 2123 2124 2125 2126 2127 2128 2213 2382 2390 2460 2531 2680 2750 2821 2844 2890 2955 3009 3206 3207 3211 3247 3315; do
  [ -s ned/bsb/$i.ogg ] || { curl -sSf -A lyd-kilder/1.0 -o ned/bsb/$i.ogg "https://bigsoundbank.com/UPLOAD/ogg/$i.ogg"; sleep 1; }
done
# Reven: National Park Service, Yellowstone (offentlig eie)
mkdir -p ned/nps; N=https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-YELLMJ23200837redfox.mp3
[ -s ned/bsb/rev-nps.ogg ] || { curl -sSf -A lyd-kilder/1.0 -o ned/nps/redfox.mp3 "$N"; ffmpeg -v error -y -i ned/nps/redfox.mp3 -ar 48000 -c:a libvorbis -q:a 7 ned/bsb/rev-nps.ogg; }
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
