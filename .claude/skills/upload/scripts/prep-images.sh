#!/bin/bash
# Resize new/modified blog images so their long edge is <= MAXDIM (and bookshelf
# covers to <= COVER_MAXDIM), then strip metadata from every image in
# static/images and assets/bookshelf (keeping the ICC colour profile).
#
# Resizing only touches JPG/JPEG/PNG files that are new or modified in the
# working tree (WebP covers are left at their size but still get stripped).
# GIFs are skipped (resizing would break animation). Already-small images are
# left untouched (no upscaling).

set -uo pipefail

MAXDIM=1440
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT" || exit 1

# Bookshelf covers (assets/bookshelf) are shown by Hugo at 400px wide WebP, so
# the source only needs a little headroom: cap the long edge at COVER_MAXDIM.
COVER_MAXDIM=800
COVER_QUALITY=75

# Phone photos are often stored sideways with an EXIF Orientation tag that tells
# viewers how to turn them. Step 3 strips that tag, so bake the rotation into
# the pixels first and reset the tag to 1 (normal).
fix_orientation() {
  local f="$1" o
  o=$(exiftool -s3 -n -Orientation "$f" 2>/dev/null)
  case "${o:-1}" in
    2) sips -f horizontal "$f" >/dev/null 2>&1 ;;
    3) sips -r 180 "$f" >/dev/null 2>&1 ;;
    4) sips -f vertical "$f" >/dev/null 2>&1 ;;
    5) sips -f horizontal "$f" >/dev/null 2>&1; sips -r 270 "$f" >/dev/null 2>&1 ;;
    6) sips -r 90 "$f" >/dev/null 2>&1 ;;
    7) sips -f horizontal "$f" >/dev/null 2>&1; sips -r 90 "$f" >/dev/null 2>&1 ;;
    8) sips -r 270 "$f" >/dev/null 2>&1 ;;
  esac
  if [ "${o:-1}" != "1" ]; then
    exiftool -n -Orientation=1 -overwrite_original "$f" >/dev/null 2>&1
    echo "  rotated  (EXIF orientation $o -> upright)   $f"
  fi
}

# compress_dir <dir> <max long edge> [jpeg quality]
# Resizes new/modified JPG/PNG files under <dir>. Never upscales.
compress_dir() {
  local dir="$1" maxdim="$2" quality="${3:-}" f w h long nw nh
  local files=()
  while IFS= read -r line; do
    files+=("$line")
  done < <(
    git status --porcelain=v1 --untracked-files=all -z \
    | tr '\0' '\n' \
    | sed -E 's/^(.{2}) //' \
    | grep -iE "^\"?${dir}/.*\\.(jpe?g|png)\"?\$" \
    | sed -E 's/^"//; s/"$//'
  )

  if [ "${#files[@]}" -eq 0 ]; then
    echo "  (no new or modified JPG/PNG images in ${dir})"
    return
  fi
  for f in "${files[@]}"; do
    [ -f "$f" ] || continue
    fix_orientation "$f"
    w=$(sips -g pixelWidth  "$f" 2>/dev/null | awk '/pixelWidth/{print $2}')
    h=$(sips -g pixelHeight "$f" 2>/dev/null | awk '/pixelHeight/{print $2}')
    if [ -z "${w:-}" ] || [ -z "${h:-}" ]; then
      echo "  ?? could not read dimensions: $f"
      continue
    fi
    if [ "$w" -ge "$h" ]; then long=$w; else long=$h; fi
    if [ "$long" -gt "$maxdim" ]; then
      if [ -n "$quality" ] && echo "$f" | grep -qiE '\.jpe?g$'; then
        sips -Z "$maxdim" -s formatOptions "$quality" "$f" >/dev/null 2>&1
      else
        sips -Z "$maxdim" "$f" >/dev/null 2>&1
      fi
      nw=$(sips -g pixelWidth  "$f" 2>/dev/null | awk '/pixelWidth/{print $2}')
      nh=$(sips -g pixelHeight "$f" 2>/dev/null | awk '/pixelHeight/{print $2}')
      echo "  resized  ${w}x${h} -> ${nw}x${nh}   $f"
    else
      echo "  kept     ${w}x${h} (long edge <= ${maxdim})   $f"
    fi
  done
}

echo "== Step 1a: compress blog images (static/images, long edge -> ${MAXDIM}px) =="
compress_dir "static/images" "$MAXDIM"

echo
echo "== Step 1b: compress bookshelf covers (assets/bookshelf, long edge -> ${COVER_MAXDIM}px, JPEG q${COVER_QUALITY}) =="
compress_dir "assets/bookshelf" "$COVER_MAXDIM" "$COVER_QUALITY"

echo
echo "== Step 3: strip metadata (exiftool, keep ICC profile + orientation) =="
# -orientation is kept as a safety net so an image is never shown sideways.
exiftool -all= -tagsfromfile @ -icc_profile -orientation -overwrite_original \
  "${ROOT}/static/images/" "${ROOT}/assets/bookshelf/" -r
