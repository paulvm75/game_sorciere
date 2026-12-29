# the lie of a set of models for the height map is worked out in the browser; here only the table of where they stand
import json,math
from mons import *
from ground import GY
print('T0',TT,GY(*TT),'F',TF)
json.dump({k:[*(round(q,2) for q in place(k)),round(GY(*place(k)[:2]),2)] for k in MON},open('out/lm.json','w'));print(open('out/lm.json').read())
