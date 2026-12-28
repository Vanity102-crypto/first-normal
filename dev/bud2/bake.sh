#!/bin/sh
# builds stillfall/play/js/buddata.js. Needs gcc, numpy, scipy, pillow, fast-simplification. About 5 minutes on 4 cores
cd "$(dirname "$0")"; O=${1:-/tmp/bud2}; mkdir -p $O; gcc -O3 -march=native -ffast-math -fopenmp sculpt.c -o $O/sculpt -lm
python3 -I pack.py $O ${2:-../../stillfall/play/js/buddata.js} fig:0:0.0045:52000:1,1536,1024,-0.56,-0.02,0.56,0.7266 head:1:0.002:46000:1,1152,1536,-0.14,0.58,0.14,0.9533 mount:2:0.0085:34000:1,1024,512,-1.35,-0.35,1.35,1.0 arm:3:0.004:13000 bare:8:0.004:8000 hand:4:0.0018:15000:1,448,720,-0.1,-0.222,0.0705,0.034:-1,448,720,-0.1,-0.222,0.0705,0.034 lid:5:0.0014:2200 monk:6:0.0055:11000 armlet:7:0.003:1500
