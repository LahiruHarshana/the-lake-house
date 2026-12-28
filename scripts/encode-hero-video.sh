#!/usr/bin/env bash
# Encodes the original Lake House drone film for scroll-scrubbed playback.
# The source file is never modified.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
INPUT="$ROOT/public/video/DJI_20261207111754_0155_D_stabilized.mp4"
OUT="$ROOT/public/video"
IMG="$ROOT/public/images"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is not installed. On macOS: brew install ffmpeg" >&2
  exit 1
fi

mkdir -p "$OUT" "$IMG"

# Shared filter keeps the 16:9 frame, drops 59.94fps to 30, and preserves bt.709.
DESKTOP_VF="scale=1920:1080:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=30"
MOBILE_VF="scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=30"
COLOR="-colorspace bt709 -color_primaries bt709 -color_trc bt709"

# The Homebrew ffmpeg build has no libwebp. Extract a PNG, then use cwebp.
POSTER_PNG="$IMG/lake-house-hero-poster.png"
ffmpeg -y -i "$INPUT" -frames:v 1 -vf "scale=1920:-2" "$POSTER_PNG"
if ! command -v cwebp >/dev/null 2>&1; then
  echo "cwebp is not installed. On macOS: brew install webp" >&2
  exit 1
fi
cwebp -quiet -q 82 "$POSTER_PNG" -o "$IMG/lake-house-hero-poster.webp"
rm -f "$POSTER_PNG"

# Keyframe every 15 frames (0.5s at 30fps) so scroll seeks stay close
# without the file-size cost of a keyframe every 8 frames.
# VP9 uses constrained quality: CRF is the quality target and -b:v is the cap,
# so a 75s film stays small enough to load with the homepage.
# cpu-used 5 is faster than the cpu-used 2 starting point and still keeps the foliage clean.
ffmpeg -y -i "$INPUT" -vf "$DESKTOP_VF" \
  -c:v libx264 -preset medium -crf 26 \
  -g 15 -keyint_min 15 -sc_threshold 0 \
  -movflags +faststart -pix_fmt yuv420p -an $COLOR \
  "$OUT/lake-house-hero-fallback.mp4" &
desktop_mp4_pid=$!

ffmpeg -y -i "$INPUT" -vf "$MOBILE_VF" \
  -c:v libx264 -preset medium -crf 28 \
  -g 15 -keyint_min 15 -sc_threshold 0 \
  -movflags +faststart -pix_fmt yuv420p -an $COLOR \
  "$OUT/lake-house-hero-mobile.mp4" &
mobile_mp4_pid=$!

wait "$desktop_mp4_pid" "$mobile_mp4_pid"

ffmpeg -y -i "$INPUT" -vf "$DESKTOP_VF" \
  -c:v libvpx-vp9 -crf 34 -b:v 2400k -deadline good -cpu-used 5 \
  -row-mt 1 -tile-columns 2 -threads 8 \
  -g 15 -an -pix_fmt yuv420p $COLOR \
  "$OUT/lake-house-hero.webm"

ffmpeg -y -i "$INPUT" -vf "$MOBILE_VF" \
  -c:v libvpx-vp9 -crf 36 -b:v 1000k -deadline good -cpu-used 5 \
  -row-mt 1 -tile-columns 1 -threads 8 \
  -g 15 -an -pix_fmt yuv420p $COLOR \
  "$OUT/lake-house-hero-mobile.webm"

echo "--- encoded assets ---"
ls -lh \
  "$OUT/lake-house-hero.webm" \
  "$OUT/lake-house-hero-fallback.mp4" \
  "$OUT/lake-house-hero-mobile.webm" \
  "$OUT/lake-house-hero-mobile.mp4" \
  "$IMG/lake-house-hero-poster.webp"

ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames \
  -of default=noprint_wrappers=1 "$OUT/lake-house-hero.webm"
