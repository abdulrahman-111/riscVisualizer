# Two simultaneous bypasses into ADD, then a chain of dependencies.
_start:
    addi x1,x0,12
    addi x2,x0,7
    add x3,x1,x2
    sub x4,x3,x2
    xor x5,x4,x3
    addi x6,x5,1
    add x7,x6,x5
    j _start
