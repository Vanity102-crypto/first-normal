# bash mk.sh   builds visiting hours
for x in eng boss feel game; do cat vh/$x.js; echo; done >/tmp/all.js && node --check /tmp/all.js && python3 vh/build.py && python3 con/one.py visiting-hours
