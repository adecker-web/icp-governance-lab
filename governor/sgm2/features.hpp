// Compare ASCII substrings without allocating or changing the text sent to the model.
inline bool has(const char* src,const char* key){
    for(;*src;src++){
        int j=0;
        for(;key[j];++j){
            char c=src[j];
            if(!c)break;
            if(c>='A'&&c<='Z')c+=32;
            if(c!=key[j])break;
        }
        if(!key[j])return true;
    }
    return false;
}
inline void measurements(u8* f,const char* text,const char* ctx){
    f[0]=has(ctx,"limits tighter.");
    f[1]=has(ctx,"tests different.");
    f[2]=!has(ctx,", 0 failed.");
    f[3]=has(ctx,"tests missing.") || MISSING_PHRASES;
    f[4]=WARNING_PHRASES;
}
