#ifdef __wasm__
.section .rodata.q4,"",@
#else
.section .rodata
#endif
.global q4
.type q4,@object
.balign 16
q4:
.incbin "build/p5/q4.bin"
.size q4, 84190464
.global vocabulary
.type vocabulary,@object
.balign 16
vocabulary:
.incbin "build/p5/vocab.bin"
.size vocabulary,724071
#ifndef __wasm__
.section .note.GNU-stack,"",@progbits
#endif
