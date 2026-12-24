import numpy as np
from pathlib import Path
def read_paths(d,n):
    a=np.fromfile(Path('long/paths' if n==32768 else 'paths')/f'd{d}_N{n}.bin',dtype='<i4').reshape(-1,1+(n+1)*d)
    steps=a[:,0]
    coords=a[:,1:].reshape(-1,n+1,d)
    target=(np.arange(1,241)*50 if n==512 else np.arange(1,13)*(25000 if n==32768 else 50000))
    assert np.array_equal(steps,target),(d,n,steps)
    assert np.all(coords[:,0,:]==0)
    assert np.all(np.abs(np.diff(coords,axis=1)).sum(axis=2)==1)
    return steps,coords
if __name__=='__main__':
    count=0
    for d in range(2,5):
        for n in 2**np.arange(7,16):
            steps,p=read_paths(d,n)
            trace=np.genfromtxt(Path('long/paths' if n==32768 else 'paths')/f'd{d}_N{n}.csv',delimiter=',',names=True)
            idx=np.searchsorted(trace['attempt'],steps)
            assert np.array_equal(trace['attempt'][idx],steps)
            assert np.allclose(trace['Re2'][idx],(p[:,-1,:]**2).sum(axis=1),rtol=5e-6)
            assert np.allclose(trace['Rg2'][idx],p.var(axis=1).sum(axis=1),rtol=6e-6)
            for x in p:
                assert len(np.unique(x,axis=0))==n+1
                count+=1
    print(count,'frames passed original-dimensional site, bond, Re2 and Rg2 tests')
