#!/usr/bin/env bash
# Run from the website root with a fresh output directory. This does not publish.
# Requires Node, FFmpeg, Ghostscript, Python GI with Cairo and librsvg.
# Use STELLA-method.pdf for both site PDFs and en*.webp for both locales.
V=${1:?supply an output directory}
set -eu
node tools/method-figure.mjs "$V"
/usr/bin/python3 - "$V" <<'PYTHON'
from pathlib import Path
import sys,gi,cairo,subprocess
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
dest=Path(sys.argv[1])
for f in sorted(dest.glob('en*.svg')):
 h=Rsvg.Handle.new_from_data(f.read_bytes())
 w,y=h.get_dimensions().width,h.get_dimensions().height
 def render(out,k,pdf=False):
    surf=cairo.PDFSurface(str(out),w*k,y*k) if pdf else cairo.ImageSurface(cairo.FORMAT_RGB24,round(w*k),round(y*k))
    if pdf:surf.set_metadata(cairo.PDF_METADATA_TITLE,'STELLA | Adaptive planning in simulated homes')
    c=cairo.Context(surf);c.scale(k,k)
    r=Rsvg.Rectangle();r.width=w;r.height=y
    h.render_document(c,r)
    if not pdf:surf.write_to_png(str(out))
    surf.finish()
 render(dest/(f.stem+'-preview.png'),.68 if f.stem=='en' else .49)
 if f.stem.startswith('en-film'):
    render(f.with_suffix('.png'),1)
 else:
    render(f.with_suffix('.png'),2)
    if f.stem=='en':render(dest/'STELLA-wide.pdf',7.12*72/w,True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(f.with_suffix('.png')),'-c:v','libwebp','-quality','93','-compression_level','5',str(f.with_suffix('.webp'))],check=True)
PYTHON
gs -dBATCH -dNOPAUSE -dQUIET -sDEVICE=pdfwrite -dCompatibilityLevel=1.6 -dAutoRotatePages=/None -dDownsampleColorImages=true -dColorImageResolution=460 -dColorImageDownsampleThreshold=1.1 -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=95 -dEmbedAllFonts=true -sOutputFile="$V/STELLA-method.pdf" "$V/STELLA-wide.pdf"
bash tools/method-motion.sh "$V"
