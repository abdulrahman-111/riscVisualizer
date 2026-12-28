# Load 42 from RAM and immediately use it in ADD.
_start:
    lui x1,0x80000
    addi x2,x0,42
    sw x2,256(x1)
    lw x3,256(x1)
    add x4,x3,x2
    addi x5,x4,1
    j _start
