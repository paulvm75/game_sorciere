import json,subprocess,sys,time,os
B=(646300,6858500,656200,6866300);W="https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:2154"
def page(t,b,i,n,props):
    u=f"{W}&TYPENAMES=BDTOPO_V3:{t}&COUNT={n}&STARTINDEX={i}&SORTBY=cleabs&BBOX={b[0]},{b[1]},{b[2]},{b[3]},EPSG:2154"+(f"&PROPERTYNAME={props}" if props else '')
    for k in range(4):
        r=subprocess.run(['curl','-s','-m','180','--compressed',u],capture_output=True).stdout
        try: return json.loads(r)['features']
        except Exception as e: print('retry',t,i,r[:200],flush=True);time.sleep(4+6*k)
    raise SystemExit('fail '+t)
def get(t,props=''):
    o=f'raw/{t}.json'
    if os.path.exists(o): return
    L=[];i=0
    while 1:
        f=page(t,B,i,5000,props);L+=[{'g':x['geometry'],'p':x['properties']} for x in f];i+=5000;print(t,len(L),flush=True)
        if len(f)<5000:break
        time.sleep(.3)
    json.dump(L,open(o,'w'))
for t in sys.argv[1:]:
    n,_,p=t.partition('=');get(n,p)
