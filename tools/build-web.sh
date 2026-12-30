#!/bin/sh
# game/core/cast.c를 WebAssembly로 바꿔 game/core.js에 글자로 담습니다. clang과 lld가 필요합니다.
set -e; cd "$(dirname "$0")/.."; mkdir -p out
clang --target=wasm32 -O3 -msimd128 -mbulk-memory -ffast-math -fno-builtin-memset -fno-builtin-memcpy -nostdlib -Wall -Wno-unused -Wno-missing-braces -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=1048576 -o out/core.wasm game/core/cast.c
node -e '
const b=require("fs").readFileSync("out/core.wasm").toString("base64");
require("fs").writeFileSync("game/core.js","// tools/build-web.sh가 game/core/ 의 C 코드에서 만든 파일입니다. 직접 고치지 마세요.\n(typeof globalThis!==\"undefined\"?globalThis:self).TD_WASM=\""+b+"\";\n");
console.log("core.js", b.length);'
