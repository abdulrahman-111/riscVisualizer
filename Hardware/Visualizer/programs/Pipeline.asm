# Sum 1^2 through 32^2. Successive squares differ by odd numbers.
# x1 holds the current square. x2 accumulates the sum.
.global _start
_start:
    addi x1,x0,1       # 1 squared = 1
    add  x2,x0,x1
    addi x1,x1,3       # 2 squared = 4
    add  x2,x2,x1
    addi x1,x1,5       # 3 squared = 9
    add  x2,x2,x1
    addi x1,x1,7       # 4 squared = 16
    add  x2,x2,x1
    addi x1,x1,9       # 5 squared = 25
    add  x2,x2,x1
    addi x1,x1,11      # 6 squared = 36
    add  x2,x2,x1
    addi x1,x1,13      # 7 squared = 49
    add  x2,x2,x1
    addi x1,x1,15      # 8 squared = 64
    add  x2,x2,x1
    addi x1,x1,17      # 9 squared = 81
    add  x2,x2,x1
    addi x1,x1,19      # 10 squared = 100
    add  x2,x2,x1
    addi x1,x1,21      # 11 squared = 121
    add  x2,x2,x1
    addi x1,x1,23      # 12 squared = 144
    add  x2,x2,x1
    addi x1,x1,25      # 13 squared = 169
    add  x2,x2,x1
    addi x1,x1,27      # 14 squared = 196
    add  x2,x2,x1
    addi x1,x1,29      # 15 squared = 225
    add  x2,x2,x1
    addi x1,x1,31      # 16 squared = 256
    add  x2,x2,x1
    addi x1,x1,33      # 17 squared = 289
    add  x2,x2,x1
    addi x1,x1,35      # 18 squared = 324
    add  x2,x2,x1
    addi x1,x1,37      # 19 squared = 361
    add  x2,x2,x1
    addi x1,x1,39      # 20 squared = 400
    add  x2,x2,x1
    addi x1,x1,41      # 21 squared = 441
    add  x2,x2,x1
    addi x1,x1,43      # 22 squared = 484
    add  x2,x2,x1
    addi x1,x1,45      # 23 squared = 529
    add  x2,x2,x1
    addi x1,x1,47      # 24 squared = 576
    add  x2,x2,x1
    addi x1,x1,49      # 25 squared = 625
    add  x2,x2,x1
    addi x1,x1,51      # 26 squared = 676
    add  x2,x2,x1
    addi x1,x1,53      # 27 squared = 729
    add  x2,x2,x1
    addi x1,x1,55      # 28 squared = 784
    add  x2,x2,x1
    addi x1,x1,57      # 29 squared = 841
    add  x2,x2,x1
    addi x1,x1,59      # 30 squared = 900
    add  x2,x2,x1
    addi x1,x1,61      # 31 squared = 961
    add  x2,x2,x1
    addi x1,x1,63      # 32 squared = 1024
    add  x2,x2,x1
# Keep the loop redirect out of the measured 68 cycles.
    nop
    nop
    nop
    j _start
