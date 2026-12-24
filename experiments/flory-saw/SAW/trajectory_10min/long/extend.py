from pathlib import Path
s=Path('../pivot.cpp').read_text().replace('mx>16384','mx>32768').replace('for(int n=128;', 'for(int n=32768;').replace('r<min(base+4,reps);r++)for(int d=4;d>=2;d--)', 'r<min(base+4,reps);r++)for(int d=4;d>=2;d--)').replace('step%50000==0','step%25000==0')
Path('long.cpp').write_text(s)
