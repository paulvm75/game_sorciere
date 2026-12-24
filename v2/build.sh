#!/bin/bash
# bundles v2/src into v2/game.js (three.js comes from npm: see TJS)
cd "$(dirname "$0")"; TJS=${TJS:-/tmp/t3}
NODE_PATH=$TJS/node_modules $TJS/node_modules/.bin/esbuild src/main.js --bundle --format=esm --minify --target=es2022 --outfile=game.js --log-level=warning
