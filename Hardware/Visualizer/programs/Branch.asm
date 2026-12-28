# Count down. Skip both writes to x7 when the branch is taken.
_start:
    addi x1,x0,3
loop:
    addi x1,x1,-1
    bne x1,x0,loop
    beq x1,x0,done
    addi x7,x0,9
    addi x7,x0,10
done:
    addi x6,x6,1
    j _start
