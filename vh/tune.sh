# bash vh/tune.sh 60 1     fights each, then 0 easy 1 normal 2 hard. add x to test one upgrade at a time
cd /fnw; for x in eng boss feel game; do cat vh/$x.js; echo; done > /tmp/all.js; timeout 280 node vh/bot.js ${1:-60} ${2:-1} $3
