// Open simple-cubic-lattice SAW. Each proposal is a uniformly sampled
// signed permutation applied about a random interior pivot. Unit lattice spacing.
#include <algorithm>
#include <fstream>
#include <string>
#include <array>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <mutex>
#include <numeric>
#include <random>
#include <thread>
#include <vector>
using namespace std;
using ClockT=chrono::steady_clock;
mutex csvlock;
struct Job{int d,n,rep,m;};
template<int D> void simulate(Job j){
    auto start=ClockT::now();
    using P=array<int,D>;
    int n=j.n;
    uint64_t seed=862385369010ULL+j.rep*100000000ULL+D*1000000ULL+n;
    mt19937_64 rng(seed);
    vector<P> p(n+1),q(n+1);
    for(int i=0;i<=n;i++)p[i][0]=i;
    int cap=1;while(cap<4*(n+1)) cap*=2;
    vector<int> seen(cap,0);
    vector<P> keys(cap);
    auto put=[&](P const& a,int t){
        uint64_t h=0;
        for(int k=0;k<D;k++)h=(h*65537)+uint64_t(a[k]+32768);
        h^=h>>30;h*=0xbf58476d1ce4e5b9ULL;h^=h>>27;h*=0x94d049bb133111ebULL;h^=h>>31;
        int pos=h&(cap-1);
        while(seen[pos]==t){if(keys[pos]==a)return false; pos=(pos+1)&(cap-1);}
        seen[pos]=t;keys[pos]=a;return true;
    };
    int warm=4000+12*n, accepted=0;
    long double e2=0,g2=0,e4=0;
    ofstream states,trace;
    if(j.rep==0){
        string stem="paths/d"+to_string(D)+"_N"+to_string(n);
        states.open(stem+".bin",ios::binary);
        trace.open(stem+".csv");
        trace<<"attempt,Re2,Rg2,accepted_total\n";
        if(!states||!trace)abort();
    }
    auto measure=[&](int step){
        double r2=0;
        array<int64_t,D> sum{};
        int64_t sq=0;
        for(int k=0;k<D;k++)r2+=p[n][k]*p[n][k];
        for(auto const& a:p)for(int k=0;k<D;k++){sum[k]+=a[k];sq+=a[k]*a[k];}
        double rg=double(sq)/(n+1);
        for(auto s:sum)rg-=double(s)*s/(n+1)/(n+1);
        e2+=r2;g2+=rg;e4+=r2*r2;
        if(j.rep==0){
            if(step%500==0 || (n==512 && step<=12000 && step%50==0))
                trace<<step<<','<<r2<<','<<rg<<','<<accepted<<'\n';
            if((n==512 && step<=12000 && step%50==0) || (n!=512 && step%25000==0)){
                states.write((char*)&step,4);
                states.write((char*)p.data(),(n+1)*sizeof(P));
            }
        }
    };
    uniform_int_distribution<int> pivot(1,n-1);
    for(int t=1;t<=warm+j.m;t++){
        int i=pivot(rng);
        P perm{},sg{};
        iota(perm.begin(),perm.end(),0);
        shuffle(perm.begin(),perm.end(),rng);
        auto bits=rng();
        for(int k=0;k<D;k++)sg[k]=((bits>>k)&1)?1:-1;
        bool ok=true;
        // Both arms are individually self-avoiding. Test sites outwards
        // from the pivot, omitting the pivot itself (fixed by the symmetry).
        for(int s=1;s<=max(i,n-i);s++){
            if(i>=s && !put(p[i-s],t)){ok=false;break;}
            if(i+s<=n){
                auto &a=q[i+s];
                for(int k=0;k<D;k++) a[k]=p[i][k]+sg[k]*(p[i+s][perm[k]]-p[i][perm[k]]);
                if(!put(a,t)){ok=false;break;}
            }
        }
        if(ok){copy(q.begin()+i+1,q.end(),p.begin()+i+1);if(t>warm)accepted++;}
        if(t>warm && (t-warm)%10==0)measure(t-warm); // include rejections
    }
    for(int i=0;i<=n;i++){
        if(!put(p[i],warm+j.m+1))abort();
        if(i){int len=0;for(int k=0;k<D;k++)len+=abs(p[i][k]-p[i-1][k]);if(len!=1)abort();}
    }
    double secs=chrono::duration<double>(ClockT::now()-start).count();
    lock_guard<mutex> lk(csvlock);
    cout<<setprecision(12)<<D<<','<<n<<','<<j.rep<<','<<seed<<','<<warm<<','<<j.m<<','<<double(accepted)/j.m<<','<<double(e2/(j.m/10))<<','<<double(g2/(j.m/10))<<','<<double(e4/(j.m/10))<<','<<secs<<endl;
}
int main(int argc,char**argv){
    if(argc!=5){cerr<<"usage: ./pivot max_N replicas production_attempts threads\n";return 2;}
    int mx=atoi(argv[1]),reps=atoi(argv[2]),m=atoi(argv[3]),threads=atoi(argv[4]);
    if(mx>32768||mx<128||reps<2||m<10||m%10||threads<1)return 2;
    vector<Job> jobs;
    for(int base=0;base<reps;base+=4)for(int n=32768;n<=mx;n*=2)
        for(int r=base;r<min(base+4,reps);r++)for(int d=4;d>=2;d--)jobs.push_back({d,n,r,m});
    atomic<size_t> idx{0};
    cout<<"d,N,rep,seed,warm,attempts,accept_including_identity,Re2,Rg2,Re4,seconds"<<endl;
    auto start=ClockT::now();
    vector<thread> pool;
    for(int t=0;t<threads;t++)pool.emplace_back([&](){
        while(true){size_t i=idx++;if(i>=jobs.size())break;auto j=jobs[i];
            if(j.d==2)simulate<2>(j);else if(j.d==3)simulate<3>(j);else simulate<4>(j);}
    });
    for(auto& t:pool)t.join();
    cerr<<"wall_seconds="<<chrono::duration<double>(ClockT::now()-start).count()<<" threads="<<threads<<endl;
}
