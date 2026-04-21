#!/bin/bash
# Generate simple placeholder PNG icons for the extension
# Requires ImageMagick: apt-get install imagemagick

# Create a simple orange/gold icon with "S" text
convert -size 16x16 xc:'#d39e00' -font Arial -pointsize 10 -fill black -gravity center -annotate +0+0 'S' icons/icon-16.png
convert -size 48x48 xc:'#d39e00' -font Arial -pointsize 32 -fill black -gravity center -annotate +0+0 'S' icons/icon-48.png
convert -size 128x128 xc:'#d39e00' -font Arial -pointsize 96 -fill black -gravity center -annotate +0+0 'S' icons/icon-128.png

echo "Icons generated successfully!"
