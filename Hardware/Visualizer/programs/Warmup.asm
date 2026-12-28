# Five independent writes. Padding keeps the demo free of redirects through C9.
.global _start
_start:
    addi x1,x0,10
    addi x2,x0,20
    addi x3,x0,30
    addi x4,x0,40
    addi x5,x0,50
    nop
    nop
    nop
    j _start
