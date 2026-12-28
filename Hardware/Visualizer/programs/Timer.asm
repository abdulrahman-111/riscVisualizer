# One-shot machine timer interrupt. Main loop counts in x8.
.global _start
_start:
    la x1,handler
    csrw mtvec,x1
    lui x2,0x2004
    li x3,40
    sw x3,0(x2)        # low half of mtimecmp
    sw zero,4(x2)      # high half, arms the deadline
    li x4,128
    csrw mie,x4        # MTIE
    csrsi mstatus,8    # global MIE
main:
    addi x8,x8,1
    j main
handler:
    csrr x5,mcause
    csrr x6,mepc
    addi x7,x7,1
    li x9,-1
    sw x9,4(x2)        # move deadline far into the future
    mret
