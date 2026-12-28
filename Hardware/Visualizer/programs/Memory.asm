# Write a mixed-sign word at 0x80000100. Exercise all RAM access widths.
.global _start
_start:
    lui x1,0x80000
    li x2,0x123480FE
    sw x2,256(x1)      # FE 80 34 12 in ascending byte addresses
    lw x3,256(x1)
    lb x4,256(x1)      # signed -2
    lbu x5,256(x1)     # unsigned 254
    lh x6,256(x1)      # signed 0xFFFF80FE
    lhu x7,256(x1)     # unsigned 0x000080FE
    sb x5,260(x1)
    sh x7,262(x1)      # second word is now 0x80FE00FE
    j _start
