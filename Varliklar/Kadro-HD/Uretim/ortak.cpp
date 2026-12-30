// İki ikili akıştaki aynı bit dizilerini bul. Kayıpsız kaynak paketinin
// yapımında kullanılır. Paketi açmak için yalnızca kaynak.py yeterlidir.
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <vector>
#include <cassert>
#include <algorithm>
using namespace std;
using B=uint8_t;
using V=vector<B>;
using U=uint32_t;
static void put(U x){for(int i=0;i<4;i++)putchar((x>>(8*i))&255);}
static U take(){U n=0;for(int i=0;i<4;i++){int a=getchar();assert(a>=0);n|=U(a)<<(i*8);}return n;}
static V bytes(){V a(take());assert(fread(a.data(),1,a.size(),stdin)==a.size());return a;}
static uint64_t word(B const* p){uint64_t x;memcpy(&x,p,8);return x;}
static uint64_t bits(V const& d,U pos){
 U n=pos>>3, k=pos&7;
 if(!k)return word(&d[n]);
 return ((word(&d[n])<<k)&(0x0101010101010101ULL*(255<<k&255)))|
        ((word(&d[n+1])>>(8-k))&(0x0101010101010101ULL*((1<<k)-1)));
}
static B shifted(V const& d,U pos){int s=pos&7;U n=pos>>3;return B((d[n]<<s)|(d[n+1]>>(8-s)));}
static U mix(uint64_t a){a^=a>>35;a*=0xbf58476d1ce4e5b9ULL;return U(a>>(64-23));}
int main(){
 V source=bytes(),target=bytes();
 assert(source.size()<(1u<<28)&&target.size()<(1u<<28));
 vector<U> slot(1<<23,~0u);
 for(U i=0;i+9<source.size();i+=24)
   for(U k=i*8;k<i*8+8;k++)slot[mix(bits(source,k))]=k;
 U i=0, last=0;
 auto literal=[&](U end){if(end>last){put(~0u);put(end-last);fwrite(&target[last],1,end-last,stdout);}};
 while(i+8<=target.size()){
   const uint64_t x=word(&target[i]);U k=slot[mix(x)];
   if(k==~0u||bits(source,k)!=x){i++;continue;}
   U start=i;
   while(k>=8&&start>last&&target[start-1]==shifted(source,k-8)){start--;k-=8;}
   U len=8+(i-start);
   while(start+len+8<=target.size()&&(k>>3)+len+9<=source.size()&&word(&target[start+len])==bits(source,k+8*len))len+=8;
   while(start+len<target.size()&&(k>>3)+len+1<source.size()&&target[start+len]==shifted(source,k+8*len))len++;
   if(len<16){i++;continue;}
   literal(start);put(k);put(len);i=last=start+len;
 }
 literal(target.size());
}
