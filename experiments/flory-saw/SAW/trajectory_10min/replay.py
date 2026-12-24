"""Instrument the identical N=512 seed/engine to recover the first proposals."""
import subprocess,tempfile
from pathlib import Path
s=Path('pivot.cpp').read_text().replace('if(j.rep==0){','if(false){').replace('if(ok){copy','''if(t-warm>50){
            lock_guard<mutex> lk(csvlock);
            cerr<<D<<','<<(t-warm)<<','<<i<<','<<ok;
            for(int k=0;k<D;k++)cerr<<','<<sg[k]*(perm[k]+1);
            cerr<<endl;
        }
        if(ok){copy''')
s=s[:s.index('int main(')]+'int main(){simulate<2>({2,512,0,550});simulate<3>({3,512,0,550});simulate<4>({4,512,0,550});}'
with tempfile.TemporaryDirectory() as tmp:
    cpp=Path(tmp)/'replay.cpp'
    cpp.write_text(s)
    binary=str(Path(tmp)/'replay')
    subprocess.run(['clang++','-O3','-std=c++17',str(cpp),'-o',binary],check=True)
    with open('proposals.csv','w') as f:subprocess.run([binary],check=True,stderr=f)
