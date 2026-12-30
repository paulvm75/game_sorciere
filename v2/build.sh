#!/bin/bash
# bundles v2/src into v2/game.js (three.js comes from npm: see TJS)
cd "$(dirname "$0")"; TJS=${TJS:-/tmp/t3}
# every spoken line the story names, so that they can be fetched ahead of time
node -e 'const fs=require("fs"),o=["story","crownfight","epic","story2","throw","collide","lastblow","finale","foes2","story3","memoir","story4","ward","warden","flock","fly","flight"],S=new Set();for(const f of o){if(!fs.existsSync("src/"+f+".js"))continue;for(const m of fs.readFileSync("src/"+f+".js","utf8").matchAll(/\x27([a-z][a-z0-9]{0,3}_[a-z0-9_]{1,12})\x27/g)){const k=m[1];if(!/^(sx|g|n|mus)_/.test(k)&&fs.existsSync("a/s/"+k+".mp3"))S.add(k)}}fs.writeFileSync("src/vlist.js","/* written by build.sh */export const VL="+JSON.stringify([...S])+";\n")'
NODE_PATH=$TJS/node_modules $TJS/node_modules/.bin/esbuild src/main.js --bundle --format=esm --minify --target=es2022 --outfile=game.js --log-level=warning
