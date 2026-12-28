# GPIO input bits 9:8 select mirror, counter, or running light.
.global _start
_start:
    lui x1,0x10010
    addi x4,x0,1
poll:
    lw x2,4(x1)
    srli x3,x2,8
    beq x3,x0,mirror
    addi x3,x3,-1
    beq x3,x0,count
    slli x4,x4,1
    andi x4,x4,255
    bne x4,x0,show
    addi x4,x0,1
    j show
count:
    addi x4,x4,1
    andi x4,x4,255
    j show
mirror:
    andi x4,x2,255
show:
    sw x4,0(x1)
    j poll
