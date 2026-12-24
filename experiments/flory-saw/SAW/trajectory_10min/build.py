from paths_io import *
import csv,sys,json
preview='--test' in sys.argv
lengths=[128*2**k for k in range(8)]
arr=np.genfromtxt('all.csv',delimiter=',',names=True)
reps=min(np.sum((arr['d']==d)&(arr['N']==n)) for n in lengths for d in (2,3,4))
reps=int(reps//4*4)
if not preview:
    assert len(arr)==576 and reps==24 and len(set(arr['seed']))==576
    assert np.all(arr['attempts']==600000)
    assert np.all(arr['Re4']>=arr['Re2']**2)
    assert not set(arr['seed'])&set(np.genfromtxt('../runs.csv',delimiter=',',names=True)['seed']) if Path('../runs.csv').exists() else True
else:reps=4
tm=Path('timing.txt').read_text().strip()
data=dict(lengths=lengths,reps=reps,runtime=round(float(tm.split('=')[1].split()[0]),2) if tm else 0,paths={},moves={},stats={},fits={})
def fit(d,a):
    x=np.log(lengths)
    re,rg,r4=a
    out={}
    for name,y in [('Re',re),('Rg',rg)]:
        for idx in [0,2,3,4]:
            out[name+str(lengths[idx])]=np.polyfit(x[idx:],np.log(y[idx:]),1)[0]/2
        if d==3:
            for idx in [0,1,2]:
                X=np.column_stack([np.ones(len(x)),x,np.exp(-0.528*x)])
                out[name+'corr'+str(lengths[idx])]=np.linalg.lstsq(X[idx:],np.log(y[idx:]),rcond=None)[0][1]/2
    if d==4:
        out['ratio']=(re[-1]/lengths[-1])/(re[0]/lengths[0])
        for n0 in [0.1,1,10]:
            out['log'+str(n0)]=np.polyfit(np.log(x-np.log(n0)),np.log(re)-x,1)[0]
    for n,k in zip(lengths,r4/re**2):
        out['M4_'+str(n)]=k
    return out
def encode(p):
    dx=np.diff(p,axis=0)
    return (dx@np.arange(1,p.shape[1]+1)+70).astype('uint8').tobytes().decode()
summary=[]
for d in [2,3,4]:
    sel=np.sort(arr[(arr['d']==d)&(arr['rep']<reps)],order=['rep','N'])
    assert np.all(sel['N'].reshape(reps,-1)==lengths)
    a=np.array([sel[col].reshape(reps,-1) for col in ['Re2','Rg2','Re4']])
    avg=a.mean(axis=1)
    f=fit(d,avg)
    jack=[fit(d,np.delete(a,i,axis=1).mean(axis=1)) for i in range(reps)]
    fitstat={k:[float(v),float(np.std([j[k] for j in jack])*np.sqrt(reps-1))] for k,v in f.items()}
    data['fits'][d]=fitstat
    print(d,{k:'%.7f ± %.7f'%tuple(v) for k,v in fitstat.items() if k.startswith('Re') or k in ['M4_16384','ratio','log1']})
    data['stats'][d]={}
    data['paths'][d]={}
    for i,n in enumerate(lengths):
        steps,p=read_paths(d,n)
        data['paths'][d][n]=[encode(v) for v in p]
        r,g,fourth=avg[:,i]; e1,e2=a[:2,:,i].std(axis=1,ddof=1)/np.sqrt(reps)
        z=[r,e1,g,e2,*fitstat['M4_'+str(n)]]
        data['stats'][d][n]=z
        summary.append([d,n,*z])
    frames=read_paths(d,512)[1]
    current=frames[0].copy()
    moves=[]
    for row in csv.reader(open('proposals.csv')):
        dim,step,i,ok,*perm=map(int,row)
        if dim!=d:continue
        assert step==51+len(moves)
        signed=np.array(perm)
        test=current.copy()
        test[i+1:]=current[i]+(current[i+1:]-current[i])[:,np.abs(signed)-1]*np.sign(signed)
        seen=set(map(tuple,current[:i+1]))
        hit=next((t for t in range(i+1,513) if tuple(test[t]) in seen),-1)
        assert (hit<0)==bool(ok)
        if ok:current=test
        if step%50==0:assert np.array_equal(current,frames[step//50-1])
        moves.append([i,hit,encode(current),encode(test)])
    assert len(moves)==500
    data['moves'][d]=moves
if not preview:
    with open('summary.csv','w') as out:
        writer=csv.writer(out,lineterminator='\n')
        writer.writerow(['d','N','Re2','se_Re2','Rg2','se_Rg2','M4','se_M4'])
        writer.writerows(summary)
    Path('fits.json').write_text(json.dumps(data['fits'],indent=2))
if not preview:
    data['lengths']=lengths+[32768]
    for d in (2,3,4):
        data['paths'][d][32768]=[encode(x) for x in read_paths(d,32768)[1]]
path=Path('test.html' if preview else 'SAW.html')
if Path('viewer.html.in').exists():
    path.write_text(Path('viewer.html.in').read_text().replace('__DATA__',json.dumps(data,separators=(',',':'))))
