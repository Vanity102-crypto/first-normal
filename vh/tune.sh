cd /fnw; for x in eng boss game; do cat vh/$x.js; echo; done > /tmp/all.js; timeout 110 node vh/bot.js ${1:-60}
