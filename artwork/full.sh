export PATH="/c/Program Files/nodejs:$PATH"; cd "$(dirname "$0")"
for j in laptop.day laptop.evening phone.day phone.evening wide.day wide.evening wide.mask; do s=40; [ $j = wide.mask ] && s=8; node render.mjs $j --scale=1 --samples=$s 2>&1 | grep -E '^(laptop|phone|wide)|ERR|rror'; done
node render.mjs thing.globe thing.map thing.suitcase thing.goggles thing.spines --samples=64 2>&1 | grep -E '^thing|rror'
