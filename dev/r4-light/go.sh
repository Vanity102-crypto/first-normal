cd /home/claude/first-normal; git fetch -q origin main; git merge-base --is-ancestor origin/main HEAD || { echo "main moved, run pub.sh again"; exit 1; }; git push origin HEAD:main 2>&1 | tail -1
