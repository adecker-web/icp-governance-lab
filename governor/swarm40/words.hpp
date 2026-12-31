inline u32 lower(char c){return c>='A'&&c<='Z'?c+32:c;}
inline bool word(u32 c){return (c>='a'&&c<='z')||(c>='0'&&c<='9');}
template<int N> static u8 specialists(const char *s,const int (&bayes)[2][1025],const int (&linear)[2][1025],const u16 (&examples)[2][N][128]){
 u8 yes=0;
 for(int k=0;k<2;k++){
   bool seen[1024]={};
   if(k==0){
     int i=0;
     while(s[i]){
       if(!word(lower(s[i]))){i++;continue;}
       u32 h=17;
       while(word(lower(s[i])))h=(h*131+lower(s[i++]))%1024;
       seen[h]=true;
     }
   }else for(int i=0;s[i]&&s[i+1]&&s[i+2];i++){
     u32 h=17;for(int j=0;j<3;j++)h=(h*131+lower(s[i+j]))%1024;seen[h]=true;
   }
   int nb=bayes[k][1024],p=linear[k][1024],count=0;
   for(int j=0;j<1024;j++)if(seen[j]){nb+=bayes[k][j];p+=linear[k][j];count++;}
   if(nb>0)yes|=1<<(1+k);
   if(p>0)yes|=1<<(3+k);
   int num[3]={-1,-1,-1},den[3]={1,1,1},labels[3]={};
   for(int j=0;j<N;j++){
     const auto &ex=examples[k][j];int n=0,d=count+ex[0];
     for(int z=1;z<=ex[0];z++)n+=seen[ex[z]];
     for(int a=0;a<3;a++)if(n*den[a]>num[a]*d){
       for(int b=2;b>a;b--){num[b]=num[b-1];den[b]=den[b-1];labels[b]=labels[b-1];}
       num[a]=n;den[a]=d;labels[a]=1-j%2;break;
     }
   }
   if(labels[0]+labels[1]+labels[2]>=2)yes|=1<<(5+k);
 }
 return yes;
}
}
