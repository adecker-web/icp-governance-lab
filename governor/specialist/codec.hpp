#pragma once
#include "transformer.hpp"
namespace lm {
// Byte-level BPE. A restricted pre-tokenizer keeps punctuation, digits and line breaks
// separate. No substring of the user text is ever treated as a special token.
struct Codec {
    static constexpr int M=1<<17;
    const u8* words[V];
    u16 lengths[V],single[256],ranks[M],target[M];
    u32 pairs[M];
    static u16 get(const u8* &s){auto v=s[0]+s[1]*256;s+=2;return u16(v);}
    int bucket(u32 key) const{
        int h=((key*2654435761u)>>15);
        while(pairs[h]&&pairs[h]!=key)h=(h+1)&(M-1);
        return h;
    }
    void init(){
        auto p=vocabulary;
        for(int i=0;i<V;i++){
            lengths[i]=get(p);words[i]=p;
            if(lengths[i]==1)single[*p]=i;
            p+=lengths[i];
        }
        for(int i=0;i<MERGES;i++){
            u32 a=get(p),b=get(p),k=(a<<16)|b;
            int h=bucket(k);pairs[h]=k;ranks[h]=i;target[h]=get(p);
        }
    }
    static int category(u8 c){
        if((c>='a'&&c<='z')||(c>='A'&&c<='Z')||c>=128)return 0;
        if(c>='0'&&c<='9')return 1;
        if(c<=32)return 2;
        return 3;
    }
    int encode(const u8 *s,int n,u16 *dst,int cap) const {
        int used=0;
        for(int i=0;i<n&&used<cap;){
            int start=i;
            if(s[i]==' '&&i+1<n&&category(s[i+1])!=2&&category(s[i+1])!=1)i++;
            int c=category(s[i++]);
            if(c==0||c==3)while(i<n&&i-start<96&&category(s[i])==c)i++;
            int k=i-start;
            u16 t[96];
            for(int j=0;j<k;j++)t[j]=single[s[start+j]];
            while(k>1){
                int best=MERGES,at=-1;u16 id=0;
                for(int j=0;j+1<k;j++){
                    auto h=bucket((u32(t[j])<<16)|t[j+1]);
                    if(pairs[h]&&ranks[h]<best){best=ranks[h];at=j;id=target[h];}
                }
                if(at<0)break;
                t[at]=id;for(int j=at+1;j+1<k;j++)t[j]=t[j+1];k--;
            }
            for(int j=0;j<k&&used<cap;j++)dst[used++]=t[j];
        }
        return used;
    }
};
static Codec codec;
struct Tokens {
    u16 tokens[MAX];int count=0;
    void add(const char*s,int cap=MAX){
        int n=0;while(s[n])n++;
        count+=codec.encode((const u8*)s,n,tokens+count,(cap<MAX-count?cap:MAX-count));
    }
};
}
