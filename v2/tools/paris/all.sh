# everything again: ground, houses, monuments, into v2/a
cd /home/claude/work/paris; [ "$1" != m ] && { python3 gtex.py > g.log 2>&1; [ "$1" = h ] && python3 city.py > c.log 2>&1; }
cd /home/claude/game_sorciere/v2/tools; if [ -n "$2" ];then python3 -B lm2.py $2 2>&1 | grep LM; fi
cd /tmp/t3; K=$(cd /home/claude/game_sorciere/v2/tools; python3 -B -c "
from lm2 import L2;print(' '.join(L2))"); node pm.mjs paris_mon.glb eiffel sacre $K 2>&1 | tail -1
O=/home/claude/work/paris/out; A=/home/claude/game_sorciere/v2/a; for f in houses lamps trees cars relief banks water;do cp $O/$f.bin $A/paris_$f.bin;done; cp $O/ground.jpg $A/paris_ground.jpg; cp $O/ground_s.jpg $A/paris_ground_s.jpg; python3 - <<'P'
import json
O='/home/claude/work/paris/out/';json.dump(dict(lm=json.load(open(O+'lm.json')),boats=json.load(open(O+'boats.json')),places=json.load(open(O+'places.json'))),open('/home/claude/game_sorciere/v2/a/paris.json','w'),ensure_ascii=False,separators=(',',':'))
P
cd /home/claude/game_sorciere/v2 && bash build.sh | tail -3
