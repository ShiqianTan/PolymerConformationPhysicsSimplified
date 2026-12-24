"""Run with python3 analyze.py [runs.csv]. Requires numpy."""
import sys
import numpy as np
from pathlib import Path
path = Path(sys.argv[1] if len(sys.argv)>1 else 'runs.csv')
data = np.genfromtxt(path, delimiter=',', names=True)
ns=np.unique(data['N'])
m=len(np.unique(data['rep']))
assert len(data)==3*len(ns)*m and m>=3
print(f'{m} independent chains per size, N =',ns.astype(int))
# Exactly two paths, pointing left and right. Enumerate both instead of sampling.
ends=np.array([-ns,ns])
nu1=np.polyfit(np.log(ns),np.log(np.mean(ends**2,axis=0)),1)[0]/2
assert abs(nu1-1)<1e-10
print(f'd=1 exact enumeration: nu={nu1:.6f}')
print('Times by d are sums of job durations divided by six, not separate wall-clock measurements.')
for d in [2,3,4]:
    rows=np.sort(data[data['d']==d], order=['rep','N'])
    assert np.all(rows['N'].reshape(m,-1)==ns)
    assert len(np.unique(rows['seed']))==len(rows)
    print(f'd={d} 6-thread share: {rows["seconds"].sum()/6:.3f} s')
    for name in ['Rg2','Re2']:
        y=rows[name].reshape(m,-1)
        def stat(avg):
            x=np.log(ns)
            z=np.log(avg)
            def slope(a,b):
                return np.polyfit(a,b,1)[0]
            result={}
            for cut in [128,512,1024]:
                ok=ns>=cut
                result[f'nu{cut}']=slope(x[ok],z[ok])/2
            if d==3:
                # Leading correction only. Additional analytic corrections omitted.
                X=np.column_stack([np.ones(len(ns)),x,ns**(-0.528)])
                result['nu_corr']=np.linalg.lstsq(X,z,rcond=None)[0][1]/2
            if d==4:
                result['growth_ratio']=(avg[-1]/ns[-1])/(avg[0]/ns[0])
                for n0 in [0.1,1,10]:
                    result[f'kappa_N0={n0}']=slope(np.log(x-np.log(n0)),z-x)
            return result
        point=stat(y.mean(axis=0))
        jk=[stat(np.delete(y,i,axis=0).mean(axis=0)) for i in range(m)]
        print(name,', '.join(f'{k}={v:.6f} ± {np.std([r[k] for r in jk])*np.sqrt(m-1):.6f}' for k,v in point.items()))
        if d==4: print('mean square size/N:',y.mean(axis=0)/ns)
