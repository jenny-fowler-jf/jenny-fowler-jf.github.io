# Renders the seasonal versions of the room: "garland" (no lights along the bookcase) and "summer" (also an open window and no fire).
# Daylight barely changes, so only the parts that differ are rendered again and blended into the everyday room.
export PATH="/c/Program Files/nodejs:$PATH"; cd "$(dirname "$0")"
copy() { cp "out/$1.f32" "out/$2.f32"; cp "out/$1.json" "out/$2.json"; }
draw() { node render.mjs "$@" 2>&1 | grep -E '^(laptop|phone|wide)|ERR|rror'; }
for l in laptop phone wide; do copy $l.day $l.day.garland; done
draw laptop.day.garland@816,120,1144,180 phone.day.garland@560,224,784,252 wide.day.garland@773,190,835,155 --samples=40; node patch.mjs
for l in laptop phone wide; do copy $l.day.garland $l.day.summer; done
draw laptop.day.summer@332,580,400,360 wide.day.summer@345,707,345,311 wide.day.summer@1668,259,449,397 --samples=40; node patch.mjs
draw wide.mask.summer --samples=8
for l in wide laptop phone; do for v in garland summer; do draw $l.evening.$v --samples=32; done; done
