curl -s -o /dev/null localhost:8201/privacy/ || { setsid nohup python3 -m http.server 8201 -d /fnw/fn >/dev/null 2>&1 < /dev/null & sleep 1; }
