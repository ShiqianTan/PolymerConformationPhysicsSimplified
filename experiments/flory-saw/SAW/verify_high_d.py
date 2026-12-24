"""Check the production pivot kernel against an exhaustive four-step count."""
import csv
from fractions import Fraction
from io import StringIO
from itertools import product
from math import sqrt
from pathlib import Path
from statistics import mean, stdev
import subprocess
from tempfile import TemporaryDirectory


def enumerate_four_steps(d):
    # The original sampler fixes the first bond along positive axis 1.
    directions = [tuple(sign * (k == axis) for k in range(d))
                  for axis in range(d) for sign in (1, -1)]
    count = total = 0
    for steps in product(directions, repeat=3):
        x = directions[0]
        seen = {(0,) * d, x}
        for step in steps:
            x = tuple(a + b for a, b in zip(x, step))
            if x in seen:
                break
            seen.add(x)
        else:
            count += 1
            total += sum(a * a for a in x)
    assert count == (2*d - 1)**3 - (2*d - 2)
    return count, Fraction(total, count)


def sample():
    # Use the original simulation function verbatim. Only the temporary
    # executable's entry point changes. Replicas 1..12 skip trajectory I/O.
    src = Path(__file__).parent / 'trajectory_10min' / 'pivot.cpp'
    kernel, sep, _ = src.read_text().partition('int main(')
    if not sep:
        raise ValueError('Could not locate the entry point in pivot.cpp')
    driver = r"""
int main(){
    cout << "d,N,rep,seed,warm,attempts,accept_including_identity,Re2,Rg2,Re4,seconds" << endl;
    for (int r=1; r<=12; r++){
        simulate<5>({5,4,r,500000});
        simulate<6>({6,4,r,500000});
    }
}
"""
    with TemporaryDirectory() as work:
        source = Path(work) / 'verify.cpp'
        binary = Path(work) / 'verify'
        source.write_text(kernel + driver)
        subprocess.run(['clang++', '-std=c++17', '-O3', '-pthread',
                        str(source), '-o', str(binary)], check=True)
        output = subprocess.check_output([str(binary)], cwd=work, text=True)
    return list(csv.DictReader(StringIO(output)))


if __name__ == '__main__':
    rows = sample()
    for d in (5, 6):
        count, exact = enumerate_four_steps(d)
        values = [float(r['Re2']) for r in rows if int(r['d']) == d]
        assert len(values) == 12
        se = stdev(values) / sqrt(len(values))
        print(f'd={d}  fixed={count}  all={2*d*count}  '
              f'exact={exact} ({float(exact):.6f})  '
              f'MC={mean(values):.6f} +/- {se:.6f}')
