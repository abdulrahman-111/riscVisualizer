addi x1, x0, 5
addi x2, x0, 10
add  x3, x1, x2

sw   x3, 0(x0)
lw   x4, 0(x0)

beq  x3, x4, 8
addi x5, x0, 99       # Should be skipped

jal  x6, 8
addi x7, x0, 77       # Should be skipped

addi x8, x0, 21

jal  x0, 0            # Infinite loop