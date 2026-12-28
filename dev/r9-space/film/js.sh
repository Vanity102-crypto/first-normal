#!/bin/bash
# js.sh PORT < code
curl -s --max-time ${T:-110} --data-binary @- http://127.0.0.1:$1/${2:-}
echo
