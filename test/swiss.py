import swisseph as swe, json, random
swe.set_sid_mode(swe.SIDM_LAHIRI)
random.seed(7)
ids={'Su':swe.SUN,'Mo':swe.MOON,'Ma':swe.MARS,'Me':swe.MERCURY,'Ju':swe.JUPITER,'Ve':swe.VENUS,'Sa':swe.SATURN,'Ra':swe.MEAN_NODE}
out=[]
for _ in range(200):
    y=random.randint(1930,2030); m=random.randint(1,12); d=random.randint(1,28); h=random.random()*24
    lat=random.uniform(-60,60); lon=random.uniform(-180,180)
    jd=swe.julday(y,m,d,h)
    row={'ms':round((jd-2440587.5)*86400000),'lat':lat,'lon':lon}
    for k,v in ids.items(): row[k]=swe.calc_ut(jd,v,swe.FLG_SIDEREAL|swe.FLG_MOSEPH)[0][0]
    row['Asc']=swe.houses_ex(jd,lat,lon,b'W',swe.FLG_SIDEREAL)[1][0]
    out.append(row)
json.dump(out,open('test/reference.json','w'))
