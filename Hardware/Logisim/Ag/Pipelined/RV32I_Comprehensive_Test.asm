.option norvc
.option norelax
.text
.globl _start
_start:
    lui x31, 0x0
    addi x31, x31, 0
    lui x1, 0x12345
    addi x1, x1, 1656
    sw x1, 0(x0)
    sw x0, 4(x0)
    sw x0, 8(x0)
    sw x0, 12(x0)
# TEST 001: Register x1 stored write/read
    lui x28, 0x0
    addi x28, x28, 1
    sw x28, 4(x0)
    lui x1, 0x13570
    addi x1, x1, 1
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x1, 0
    lui x30, 0x13570
    addi x30, x30, 1
    beq x29, x30, ok_20
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_20:
# TEST 002: Register x2 stored write/read
    lui x28, 0x0
    addi x28, x28, 2
    sw x28, 4(x0)
    lui x2, 0x13570
    addi x2, x2, 2
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x2, 0
    lui x30, 0x13570
    addi x30, x30, 2
    beq x29, x30, ok_36
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_36:
# TEST 003: Register x3 stored write/read
    lui x28, 0x0
    addi x28, x28, 3
    sw x28, 4(x0)
    lui x3, 0x13570
    addi x3, x3, 3
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x3, 0
    lui x30, 0x13570
    addi x30, x30, 3
    beq x29, x30, ok_52
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_52:
# TEST 004: Register x4 stored write/read
    lui x28, 0x0
    addi x28, x28, 4
    sw x28, 4(x0)
    lui x4, 0x13570
    addi x4, x4, 4
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x4, 0
    lui x30, 0x13570
    addi x30, x30, 4
    beq x29, x30, ok_68
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_68:
# TEST 005: Register x5 stored write/read
    lui x28, 0x0
    addi x28, x28, 5
    sw x28, 4(x0)
    lui x5, 0x13570
    addi x5, x5, 5
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x5, 0
    lui x30, 0x13570
    addi x30, x30, 5
    beq x29, x30, ok_84
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_84:
# TEST 006: Register x6 stored write/read
    lui x28, 0x0
    addi x28, x28, 6
    sw x28, 4(x0)
    lui x6, 0x13570
    addi x6, x6, 6
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x6, 0
    lui x30, 0x13570
    addi x30, x30, 6
    beq x29, x30, ok_100
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_100:
# TEST 007: Register x7 stored write/read
    lui x28, 0x0
    addi x28, x28, 7
    sw x28, 4(x0)
    lui x7, 0x13570
    addi x7, x7, 7
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x7, 0
    lui x30, 0x13570
    addi x30, x30, 7
    beq x29, x30, ok_116
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_116:
# TEST 008: Register x8 stored write/read
    lui x28, 0x0
    addi x28, x28, 8
    sw x28, 4(x0)
    lui x8, 0x13570
    addi x8, x8, 8
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x8, 0
    lui x30, 0x13570
    addi x30, x30, 8
    beq x29, x30, ok_132
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_132:
# TEST 009: Register x9 stored write/read
    lui x28, 0x0
    addi x28, x28, 9
    sw x28, 4(x0)
    lui x9, 0x13570
    addi x9, x9, 9
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x9, 0
    lui x30, 0x13570
    addi x30, x30, 9
    beq x29, x30, ok_148
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_148:
# TEST 010: Register x10 stored write/read
    lui x28, 0x0
    addi x28, x28, 10
    sw x28, 4(x0)
    lui x10, 0x13570
    addi x10, x10, 10
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x10, 0
    lui x30, 0x13570
    addi x30, x30, 10
    beq x29, x30, ok_164
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_164:
# TEST 011: Register x11 stored write/read
    lui x28, 0x0
    addi x28, x28, 11
    sw x28, 4(x0)
    lui x11, 0x13570
    addi x11, x11, 11
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x11, 0
    lui x30, 0x13570
    addi x30, x30, 11
    beq x29, x30, ok_180
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_180:
# TEST 012: Register x12 stored write/read
    lui x28, 0x0
    addi x28, x28, 12
    sw x28, 4(x0)
    lui x12, 0x13570
    addi x12, x12, 12
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x12, 0
    lui x30, 0x13570
    addi x30, x30, 12
    beq x29, x30, ok_196
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_196:
# TEST 013: Register x13 stored write/read
    lui x28, 0x0
    addi x28, x28, 13
    sw x28, 4(x0)
    lui x13, 0x13570
    addi x13, x13, 13
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x13, 0
    lui x30, 0x13570
    addi x30, x30, 13
    beq x29, x30, ok_212
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_212:
# TEST 014: Register x14 stored write/read
    lui x28, 0x0
    addi x28, x28, 14
    sw x28, 4(x0)
    lui x14, 0x13570
    addi x14, x14, 14
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x14, 0
    lui x30, 0x13570
    addi x30, x30, 14
    beq x29, x30, ok_228
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_228:
# TEST 015: Register x15 stored write/read
    lui x28, 0x0
    addi x28, x28, 15
    sw x28, 4(x0)
    lui x15, 0x13570
    addi x15, x15, 15
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x15, 0
    lui x30, 0x13570
    addi x30, x30, 15
    beq x29, x30, ok_244
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_244:
# TEST 016: Register x16 stored write/read
    lui x28, 0x0
    addi x28, x28, 16
    sw x28, 4(x0)
    lui x16, 0x13570
    addi x16, x16, 16
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x16, 0
    lui x30, 0x13570
    addi x30, x30, 16
    beq x29, x30, ok_260
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_260:
# TEST 017: Register x17 stored write/read
    lui x28, 0x0
    addi x28, x28, 17
    sw x28, 4(x0)
    lui x17, 0x13570
    addi x17, x17, 17
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x17, 0
    lui x30, 0x13570
    addi x30, x30, 17
    beq x29, x30, ok_276
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_276:
# TEST 018: Register x18 stored write/read
    lui x28, 0x0
    addi x28, x28, 18
    sw x28, 4(x0)
    lui x18, 0x13570
    addi x18, x18, 18
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x18, 0
    lui x30, 0x13570
    addi x30, x30, 18
    beq x29, x30, ok_292
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_292:
# TEST 019: Register x19 stored write/read
    lui x28, 0x0
    addi x28, x28, 19
    sw x28, 4(x0)
    lui x19, 0x13570
    addi x19, x19, 19
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x19, 0
    lui x30, 0x13570
    addi x30, x30, 19
    beq x29, x30, ok_308
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_308:
# TEST 020: Register x20 stored write/read
    lui x28, 0x0
    addi x28, x28, 20
    sw x28, 4(x0)
    lui x20, 0x13570
    addi x20, x20, 20
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x20, 0
    lui x30, 0x13570
    addi x30, x30, 20
    beq x29, x30, ok_324
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_324:
# TEST 021: Register x21 stored write/read
    lui x28, 0x0
    addi x28, x28, 21
    sw x28, 4(x0)
    lui x21, 0x13570
    addi x21, x21, 21
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x21, 0
    lui x30, 0x13570
    addi x30, x30, 21
    beq x29, x30, ok_340
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_340:
# TEST 022: Register x22 stored write/read
    lui x28, 0x0
    addi x28, x28, 22
    sw x28, 4(x0)
    lui x22, 0x13570
    addi x22, x22, 22
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x22, 0
    lui x30, 0x13570
    addi x30, x30, 22
    beq x29, x30, ok_356
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_356:
# TEST 023: Register x23 stored write/read
    lui x28, 0x0
    addi x28, x28, 23
    sw x28, 4(x0)
    lui x23, 0x13570
    addi x23, x23, 23
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x23, 0
    lui x30, 0x13570
    addi x30, x30, 23
    beq x29, x30, ok_372
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_372:
# TEST 024: Register x24 stored write/read
    lui x28, 0x0
    addi x28, x28, 24
    sw x28, 4(x0)
    lui x24, 0x13570
    addi x24, x24, 24
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x24, 0
    lui x30, 0x13570
    addi x30, x30, 24
    beq x29, x30, ok_388
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_388:
# TEST 025: Register x25 stored write/read
    lui x28, 0x0
    addi x28, x28, 25
    sw x28, 4(x0)
    lui x25, 0x13570
    addi x25, x25, 25
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x25, 0
    lui x30, 0x13570
    addi x30, x30, 25
    beq x29, x30, ok_404
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_404:
# TEST 026: Register x26 stored write/read
    lui x28, 0x0
    addi x28, x28, 26
    sw x28, 4(x0)
    lui x26, 0x13570
    addi x26, x26, 26
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x26, 0
    lui x30, 0x13570
    addi x30, x30, 26
    beq x29, x30, ok_420
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_420:
# TEST 027: Register x27 stored write/read
    lui x28, 0x0
    addi x28, x28, 27
    sw x28, 4(x0)
    lui x27, 0x13570
    addi x27, x27, 27
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x27, 0
    lui x30, 0x13570
    addi x30, x30, 27
    beq x29, x30, ok_436
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_436:
# TEST 028: x0 rejects ALU, LUI and load writes
    lui x28, 0x0
    addi x28, x28, 28
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 123
    addi x0, x1, 7
    lui x0, 0xfffff
    sw x1, 128(x0)
    lw x0, 128(x0)
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x29, x0, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_456
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_456:
# TEST 029: x28-x31 write/read
    lui x28, 0x0
    addi x28, x28, 29
    sw x28, 4(x0)
    lui x29, 0x24680
    addi x29, x29, 29
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    sw x29, 128(x0)
    lui x30, 0x24680
    addi x30, x30, 30
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    sw x30, 132(x0)
    lui x31, 0x24680
    addi x31, x31, 31
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    sw x31, 136(x0)
    lw x1, 128(x0)
    addi x29, x1, 0
    lui x30, 0x24680
    addi x30, x30, 29
    beq x29, x30, ok_488
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_488:
    lw x1, 132(x0)
    addi x29, x1, 0
    lui x30, 0x24680
    addi x30, x30, 30
    beq x29, x30, ok_496
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_496:
    lw x1, 136(x0)
    addi x29, x1, 0
    lui x30, 0x24680
    addi x30, x30, 31
    beq x29, x30, ok_504
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_504:
    lui x31, 0x0
    addi x31, x31, 0
    addi x29, x28, 0
    lui x30, 0x0
    addi x30, x30, 29
    beq x29, x30, ok_513
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_513:
# TEST 030: ADD a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 30
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_528
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_528:
# TEST 031: ADD a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 31
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_543
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_543:
# TEST 032: ADD a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 32
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 31
    beq x29, x30, ok_558
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_558:
# TEST 033: ADD a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 33
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 31
    beq x29, x30, ok_573
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_573:
# TEST 034: ADD a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 34
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_588
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_588:
# TEST 035: ADD a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 35
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_603
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_603:
# TEST 036: ADD a=3FB3A7C5 b=8569C83E
    lui x28, 0x0
    addi x28, x28, 36
    sw x28, 4(x0)
    lui x1, 0x3fb3a
    addi x1, x1, 1989
    lui x2, 0x8569d
    addi x2, x2, -1986
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xc51d7
    addi x30, x30, 3
    beq x29, x30, ok_618
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_618:
# TEST 037: ADD a=87521E6C b=C3F778E0
    lui x28, 0x0
    addi x28, x28, 37
    sw x28, 4(x0)
    lui x1, 0x87522
    addi x1, x1, -404
    lui x2, 0xc3f78
    addi x2, x2, -1824
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x4b499
    addi x30, x30, 1868
    beq x29, x30, ok_633
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_633:
# TEST 038: ADD a=9459FF33 b=6B442140
    lui x28, 0x0
    addi x28, x28, 38
    sw x28, 4(x0)
    lui x1, 0x945a0
    addi x1, x1, -205
    lui x2, 0x6b442
    addi x2, x2, 320
    add x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xff9e2
    addi x30, x30, 115
    beq x29, x30, ok_648
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_648:
# TEST 039: SUB a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 39
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_663
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_663:
# TEST 040: SUB a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 40
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -2
    beq x29, x30, ok_678
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_678:
# TEST 041: SUB a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 41
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -31
    beq x29, x30, ok_693
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_693:
# TEST 042: SUB a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 42
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -33
    beq x29, x30, ok_708
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_708:
# TEST 043: SUB a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 43
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 1
    beq x29, x30, ok_723
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_723:
# TEST 044: SUB a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 44
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xab54b
    addi x30, x30, -1195
    beq x29, x30, ok_738
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_738:
# TEST 045: SUB a=B3739F79 b=976FD4DF
    lui x28, 0x0
    addi x28, x28, 45
    sw x28, 4(x0)
    lui x1, 0xb373a
    addi x1, x1, -135
    lui x2, 0x976fd
    addi x2, x2, 1247
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x1c03d
    addi x30, x30, -1382
    beq x29, x30, ok_753
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_753:
# TEST 046: SUB a=6488E8AB b=2D429D7F
    lui x28, 0x0
    addi x28, x28, 46
    sw x28, 4(x0)
    lui x1, 0x6488f
    addi x1, x1, -1877
    lui x2, 0x2d42a
    addi x2, x2, -641
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x37465
    addi x30, x30, -1236
    beq x29, x30, ok_768
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_768:
# TEST 047: SUB a=000DBCF6 b=3970A0CF
    lui x28, 0x0
    addi x28, x28, 47
    sw x28, 4(x0)
    lui x1, 0xdc
    addi x1, x1, -778
    lui x2, 0x3970a
    addi x2, x2, 207
    sub x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xc69d2
    addi x30, x30, -985
    beq x29, x30, ok_783
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_783:
# TEST 048: AND a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 48
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_798
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_798:
# TEST 049: AND a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 49
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_813
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_813:
# TEST 050: AND a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 50
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_828
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_828:
# TEST 051: AND a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 51
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 32
    beq x29, x30, ok_843
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_843:
# TEST 052: AND a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 52
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 0
    beq x29, x30, ok_858
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_858:
# TEST 053: AND a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 53
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_873
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_873:
# TEST 054: AND a=B781E013 b=8948722B
    lui x28, 0x0
    addi x28, x28, 54
    sw x28, 4(x0)
    lui x1, 0xb781e
    addi x1, x1, 19
    lui x2, 0x89487
    addi x2, x2, 555
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x81006
    addi x30, x30, 3
    beq x29, x30, ok_888
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_888:
# TEST 055: AND a=3DE3DA31 b=00949476
    lui x28, 0x0
    addi x28, x28, 55
    sw x28, 4(x0)
    lui x1, 0x3de3e
    addi x1, x1, -1487
    lui x2, 0x949
    addi x2, x2, 1142
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x809
    addi x30, x30, 48
    beq x29, x30, ok_903
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_903:
# TEST 056: AND a=9BAB6DD9 b=1188AF2B
    lui x28, 0x0
    addi x28, x28, 56
    sw x28, 4(x0)
    lui x1, 0x9bab7
    addi x1, x1, -551
    lui x2, 0x1188b
    addi x2, x2, -213
    and x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x11883
    addi x30, x30, -759
    beq x29, x30, ok_918
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_918:
# TEST 057: OR a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 57
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_933
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_933:
# TEST 058: OR a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 58
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_948
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_948:
# TEST 059: OR a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 59
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 31
    beq x29, x30, ok_963
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_963:
# TEST 060: OR a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 60
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_978
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_978:
# TEST 061: OR a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 61
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_993
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_993:
# TEST 062: OR a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 62
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_1008
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1008:
# TEST 063: OR a=2E281650 b=9825AB06
    lui x28, 0x0
    addi x28, x28, 63
    sw x28, 4(x0)
    lui x1, 0x2e281
    addi x1, x1, 1616
    lui x2, 0x9825b
    addi x2, x2, -1274
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xbe2dc
    addi x30, x30, -170
    beq x29, x30, ok_1023
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1023:
# TEST 064: OR a=33A71BD6 b=81839085
    lui x28, 0x0
    addi x28, x28, 64
    sw x28, 4(x0)
    lui x1, 0x33a72
    addi x1, x1, -1066
    lui x2, 0x81839
    addi x2, x2, 133
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xb3a7a
    addi x30, x30, -1065
    beq x29, x30, ok_1038
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1038:
# TEST 065: OR a=C7FAC258 b=8ECA4FFB
    lui x28, 0x0
    addi x28, x28, 65
    sw x28, 4(x0)
    lui x1, 0xc7fac
    addi x1, x1, 600
    lui x2, 0x8eca5
    addi x2, x2, -5
    or x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xcffad
    addi x30, x30, -5
    beq x29, x30, ok_1053
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1053:
# TEST 066: XOR a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 66
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1068
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1068:
# TEST 067: XOR a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 67
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -2
    beq x29, x30, ok_1083
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1083:
# TEST 068: XOR a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 68
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 31
    beq x29, x30, ok_1098
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1098:
# TEST 069: XOR a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 69
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -33
    beq x29, x30, ok_1113
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1113:
# TEST 070: XOR a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 70
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_1128
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1128:
# TEST 071: XOR a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 71
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_1143
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1143:
# TEST 072: XOR a=DD0870C2 b=208B4305
    lui x28, 0x0
    addi x28, x28, 72
    sw x28, 4(x0)
    lui x1, 0xdd087
    addi x1, x1, 194
    lui x2, 0x208b4
    addi x2, x2, 773
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xfd833
    addi x30, x30, 967
    beq x29, x30, ok_1158
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1158:
# TEST 073: XOR a=878AD12D b=9BC085D5
    lui x28, 0x0
    addi x28, x28, 73
    sw x28, 4(x0)
    lui x1, 0x878ad
    addi x1, x1, 301
    lui x2, 0x9bc08
    addi x2, x2, 1493
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x1c4a5
    addi x30, x30, 1272
    beq x29, x30, ok_1173
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1173:
# TEST 074: XOR a=61D7B08D b=0A81707C
    lui x28, 0x0
    addi x28, x28, 74
    sw x28, 4(x0)
    lui x1, 0x61d7b
    addi x1, x1, 141
    lui x2, 0xa817
    addi x2, x2, 124
    xor x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x6b56c
    addi x30, x30, 241
    beq x29, x30, ok_1188
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1188:
# TEST 075: SLT a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 75
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1203
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1203:
# TEST 076: SLT a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 76
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1218
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1218:
# TEST 077: SLT a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 77
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1233
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1233:
# TEST 078: SLT a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 78
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1248
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1248:
# TEST 079: SLT a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 79
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1263
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1263:
# TEST 080: SLT a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 80
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1278
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1278:
# TEST 081: SLT a=B8C4CF33 b=CC858F8A
    lui x28, 0x0
    addi x28, x28, 81
    sw x28, 4(x0)
    lui x1, 0xb8c4d
    addi x1, x1, -205
    lui x2, 0xcc859
    addi x2, x2, -118
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1293
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1293:
# TEST 082: SLT a=FA65ECA4 b=78C04030
    lui x28, 0x0
    addi x28, x28, 82
    sw x28, 4(x0)
    lui x1, 0xfa65f
    addi x1, x1, -860
    lui x2, 0x78c04
    addi x2, x2, 48
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1308
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1308:
# TEST 083: SLT a=FF434101 b=C36D4270
    lui x28, 0x0
    addi x28, x28, 83
    sw x28, 4(x0)
    lui x1, 0xff434
    addi x1, x1, 257
    lui x2, 0xc36d4
    addi x2, x2, 624
    slt x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1323
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1323:
# TEST 084: SLTU a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 84
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1338
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1338:
# TEST 085: SLTU a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 85
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1353
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1353:
# TEST 086: SLTU a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 86
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1368
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1368:
# TEST 087: SLTU a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 87
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1383
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1383:
# TEST 088: SLTU a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 88
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1398
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1398:
# TEST 089: SLTU a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 89
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1413
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1413:
# TEST 090: SLTU a=8BF3464D b=35F1470E
    lui x28, 0x0
    addi x28, x28, 90
    sw x28, 4(x0)
    lui x1, 0x8bf34
    addi x1, x1, 1613
    lui x2, 0x35f14
    addi x2, x2, 1806
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1428
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1428:
# TEST 091: SLTU a=5EE8FA8A b=B107343C
    lui x28, 0x0
    addi x28, x28, 91
    sw x28, 4(x0)
    lui x1, 0x5ee90
    addi x1, x1, -1398
    lui x2, 0xb1073
    addi x2, x2, 1084
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1443
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1443:
# TEST 092: SLTU a=EBCE232D b=C902E943
    lui x28, 0x0
    addi x28, x28, 92
    sw x28, 4(x0)
    lui x1, 0xebce2
    addi x1, x1, 813
    lui x2, 0xc902f
    addi x2, x2, -1725
    sltu x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1458
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1458:
# TEST 093: SLL a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 93
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1473
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1473:
# TEST 094: SLL a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 94
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -2
    beq x29, x30, ok_1488
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1488:
# TEST 095: SLL a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 95
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1503
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1503:
# TEST 096: SLL a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 96
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_1518
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1518:
# TEST 097: SLL a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 97
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1533
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1533:
# TEST 098: SLL a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 98
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0xb5400
    addi x30, x30, 0
    beq x29, x30, ok_1548
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1548:
# TEST 099: SLL a=A563C879 b=E65FF92C
    lui x28, 0x0
    addi x28, x28, 99
    sw x28, 4(x0)
    lui x1, 0xa563d
    addi x1, x1, -1927
    lui x2, 0xe6600
    addi x2, x2, -1748
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x3c879
    addi x30, x30, 0
    beq x29, x30, ok_1563
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1563:
# TEST 100: SLL a=17AAA074 b=E3A63900
    lui x28, 0x0
    addi x28, x28, 100
    sw x28, 4(x0)
    lui x1, 0x17aaa
    addi x1, x1, 116
    lui x2, 0xe3a64
    addi x2, x2, -1792
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x17aaa
    addi x30, x30, 116
    beq x29, x30, ok_1578
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1578:
# TEST 101: SLL a=7F70E584 b=EA2C3C6F
    lui x28, 0x0
    addi x28, x28, 101
    sw x28, 4(x0)
    lui x1, 0x7f70e
    addi x1, x1, 1412
    lui x2, 0xea2c4
    addi x2, x2, -913
    sll x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x72c20
    addi x30, x30, 0
    beq x29, x30, ok_1593
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1593:
# TEST 102: SRL a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 102
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1608
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1608:
# TEST 103: SRL a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 103
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_1623
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1623:
# TEST 104: SRL a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 104
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1638
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1638:
# TEST 105: SRL a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 105
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_1653
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1653:
# TEST 106: SRL a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 106
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_1668
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1668:
# TEST 107: SRL a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 107
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 685
    beq x29, x30, ok_1683
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1683:
# TEST 108: SRL a=907432CE b=BF232C7B
    lui x28, 0x0
    addi x28, x28, 108
    sw x28, 4(x0)
    lui x1, 0x90743
    addi x1, x1, 718
    lui x2, 0xbf233
    addi x2, x2, -901
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 18
    beq x29, x30, ok_1698
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1698:
# TEST 109: SRL a=245281D9 b=AC95D9D7
    lui x28, 0x0
    addi x28, x28, 109
    sw x28, 4(x0)
    lui x1, 0x24528
    addi x1, x1, 473
    lui x2, 0xac95e
    addi x2, x2, -1577
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 72
    beq x29, x30, ok_1713
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1713:
# TEST 110: SRL a=AD570BFE b=5FA8509D
    lui x28, 0x0
    addi x28, x28, 110
    sw x28, 4(x0)
    lui x1, 0xad571
    addi x1, x1, -1026
    lui x2, 0x5fa85
    addi x2, x2, 157
    srl x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 5
    beq x29, x30, ok_1728
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1728:
# TEST 111: SRA a=00000000 b=00000000
    lui x28, 0x0
    addi x28, x28, 111
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_1743
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1743:
# TEST 112: SRA a=FFFFFFFF b=00000001
    lui x28, 0x0
    addi x28, x28, 112
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_1758
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1758:
# TEST 113: SRA a=80000000 b=0000001F
    lui x28, 0x0
    addi x28, x28, 113
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 31
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_1773
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1773:
# TEST 114: SRA a=7FFFFFFF b=00000020
    lui x28, 0x0
    addi x28, x28, 114
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 32
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1
    beq x29, x30, ok_1788
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1788:
# TEST 115: SRA a=80000000 b=FFFFFFFF
    lui x28, 0x0
    addi x28, x28, 115
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, -1
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_1803
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1803:
# TEST 116: SRA a=55AA55AA b=AA55AA55
    lui x28, 0x0
    addi x28, x28, 116
    sw x28, 4(x0)
    lui x1, 0x55aa5
    addi x1, x1, 1450
    lui x2, 0xaa55b
    addi x2, x2, -1451
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 685
    beq x29, x30, ok_1818
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1818:
# TEST 117: SRA a=3812C3BB b=DB934C0B
    lui x28, 0x0
    addi x28, x28, 117
    sw x28, 4(x0)
    lui x1, 0x3812c
    addi x1, x1, 955
    lui x2, 0xdb935
    addi x2, x2, -1013
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x70
    addi x30, x30, 600
    beq x29, x30, ok_1833
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1833:
# TEST 118: SRA a=9F140AB2 b=8A4A5C7C
    lui x28, 0x0
    addi x28, x28, 118
    sw x28, 4(x0)
    lui x1, 0x9f141
    addi x1, x1, -1358
    lui x2, 0x8a4a6
    addi x2, x2, -900
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -7
    beq x29, x30, ok_1848
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1848:
# TEST 119: SRA a=8AD5AF5C b=594180D7
    lui x28, 0x0
    addi x28, x28, 119
    sw x28, 4(x0)
    lui x1, 0x8ad5b
    addi x1, x1, -164
    lui x2, 0x59418
    addi x2, x2, 215
    sra x3, x1, x2
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -235
    beq x29, x30, ok_1863
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1863:
# TEST 120: ADDI immediate=-2048
    lui x28, 0x0
    addi x28, x28, 120
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -2043
    beq x29, x30, ok_1876
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1876:
# TEST 121: ADDI immediate=-1024
    lui x28, 0x0
    addi x28, x28, 121
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1019
    beq x29, x30, ok_1889
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1889:
# TEST 122: ADDI immediate=-1
    lui x28, 0x0
    addi x28, x28, 122
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 4
    beq x29, x30, ok_1902
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1902:
# TEST 123: ADDI immediate=0
    lui x28, 0x0
    addi x28, x28, 123
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_1915
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1915:
# TEST 124: ADDI immediate=1
    lui x28, 0x0
    addi x28, x28, 124
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 6
    beq x29, x30, ok_1928
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1928:
# TEST 125: ADDI immediate=1024
    lui x28, 0x0
    addi x28, x28, 125
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 1029
    beq x29, x30, ok_1941
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1941:
# TEST 126: ADDI immediate=2047
    lui x28, 0x0
    addi x28, x28, 126
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    addi x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x80001
    addi x30, x30, -2044
    beq x29, x30, ok_1954
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1954:
# TEST 127: ANDI immediate=-2048
    lui x28, 0x0
    addi x28, x28, 127
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 0
    beq x29, x30, ok_1967
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1967:
# TEST 128: ANDI immediate=-1024
    lui x28, 0x0
    addi x28, x28, 128
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 0
    beq x29, x30, ok_1980
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1980:
# TEST 129: ANDI immediate=-1
    lui x28, 0x0
    addi x28, x28, 129
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_1993
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_1993:
# TEST 130: ANDI immediate=0
    lui x28, 0x0
    addi x28, x28, 130
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2006
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2006:
# TEST 131: ANDI immediate=1
    lui x28, 0x0
    addi x28, x28, 131
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2019
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2019:
# TEST 132: ANDI immediate=1024
    lui x28, 0x0
    addi x28, x28, 132
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2032
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2032:
# TEST 133: ANDI immediate=2047
    lui x28, 0x0
    addi x28, x28, 133
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    andi x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 5
    beq x29, x30, ok_2045
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2045:
# TEST 134: ORI immediate=-2048
    lui x28, 0x0
    addi x28, x28, 134
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -2043
    beq x29, x30, ok_2058
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2058:
# TEST 135: ORI immediate=-1024
    lui x28, 0x0
    addi x28, x28, 135
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1019
    beq x29, x30, ok_2071
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2071:
# TEST 136: ORI immediate=-1
    lui x28, 0x0
    addi x28, x28, 136
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_2084
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2084:
# TEST 137: ORI immediate=0
    lui x28, 0x0
    addi x28, x28, 137
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2097
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2097:
# TEST 138: ORI immediate=1
    lui x28, 0x0
    addi x28, x28, 138
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2110
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2110:
# TEST 139: ORI immediate=1024
    lui x28, 0x0
    addi x28, x28, 139
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 1029
    beq x29, x30, ok_2123
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2123:
# TEST 140: ORI immediate=2047
    lui x28, 0x0
    addi x28, x28, 140
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    ori x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 2047
    beq x29, x30, ok_2136
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2136:
# TEST 141: XORI immediate=-2048
    lui x28, 0x0
    addi x28, x28, 141
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -2043
    beq x29, x30, ok_2149
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2149:
# TEST 142: XORI immediate=-1024
    lui x28, 0x0
    addi x28, x28, 142
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -1019
    beq x29, x30, ok_2162
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2162:
# TEST 143: XORI immediate=-1
    lui x28, 0x0
    addi x28, x28, 143
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, -6
    beq x29, x30, ok_2175
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2175:
# TEST 144: XORI immediate=0
    lui x28, 0x0
    addi x28, x28, 144
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2188
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2188:
# TEST 145: XORI immediate=1
    lui x28, 0x0
    addi x28, x28, 145
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 4
    beq x29, x30, ok_2201
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2201:
# TEST 146: XORI immediate=1024
    lui x28, 0x0
    addi x28, x28, 146
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 1029
    beq x29, x30, ok_2214
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2214:
# TEST 147: XORI immediate=2047
    lui x28, 0x0
    addi x28, x28, 147
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    xori x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 2042
    beq x29, x30, ok_2227
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2227:
# TEST 148: SLTI immediate=-2048
    lui x28, 0x0
    addi x28, x28, 148
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2240
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2240:
# TEST 149: SLTI immediate=-1024
    lui x28, 0x0
    addi x28, x28, 149
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2253
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2253:
# TEST 150: SLTI immediate=-1
    lui x28, 0x0
    addi x28, x28, 150
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2266
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2266:
# TEST 151: SLTI immediate=0
    lui x28, 0x0
    addi x28, x28, 151
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2279
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2279:
# TEST 152: SLTI immediate=1
    lui x28, 0x0
    addi x28, x28, 152
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2292
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2292:
# TEST 153: SLTI immediate=1024
    lui x28, 0x0
    addi x28, x28, 153
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2305
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2305:
# TEST 154: SLTI immediate=2047
    lui x28, 0x0
    addi x28, x28, 154
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slti x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2318
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2318:
# TEST 155: SLTIU immediate=-2048
    lui x28, 0x0
    addi x28, x28, 155
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, -2048
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2331
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2331:
# TEST 156: SLTIU immediate=-1024
    lui x28, 0x0
    addi x28, x28, 156
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, -1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2344
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2344:
# TEST 157: SLTIU immediate=-1
    lui x28, 0x0
    addi x28, x28, 157
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, -1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2357
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2357:
# TEST 158: SLTIU immediate=0
    lui x28, 0x0
    addi x28, x28, 158
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2370
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2370:
# TEST 159: SLTIU immediate=1
    lui x28, 0x0
    addi x28, x28, 159
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2383
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2383:
# TEST 160: SLTIU immediate=1024
    lui x28, 0x0
    addi x28, x28, 160
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, 1024
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2396
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2396:
# TEST 161: SLTIU immediate=2047
    lui x28, 0x0
    addi x28, x28, 161
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    sltiu x3, x1, 2047
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2409
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2409:
# TEST 162: SLLI shift=0
    lui x28, 0x0
    addi x28, x28, 162
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slli x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2422
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2422:
# TEST 163: SLLI shift=1
    lui x28, 0x0
    addi x28, x28, 163
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slli x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 10
    beq x29, x30, ok_2435
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2435:
# TEST 164: SLLI shift=7
    lui x28, 0x0
    addi x28, x28, 164
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slli x3, x1, 7
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 640
    beq x29, x30, ok_2448
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2448:
# TEST 165: SLLI shift=16
    lui x28, 0x0
    addi x28, x28, 165
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slli x3, x1, 16
    addi x29, x3, 0
    lui x30, 0x50
    addi x30, x30, 0
    beq x29, x30, ok_2461
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2461:
# TEST 166: SLLI shift=31
    lui x28, 0x0
    addi x28, x28, 166
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    slli x3, x1, 31
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 0
    beq x29, x30, ok_2474
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2474:
# TEST 167: SRLI shift=0
    lui x28, 0x0
    addi x28, x28, 167
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srli x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2487
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2487:
# TEST 168: SRLI shift=1
    lui x28, 0x0
    addi x28, x28, 168
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srli x3, x1, 1
    addi x29, x3, 0
    lui x30, 0x40000
    addi x30, x30, 2
    beq x29, x30, ok_2500
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2500:
# TEST 169: SRLI shift=7
    lui x28, 0x0
    addi x28, x28, 169
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srli x3, x1, 7
    addi x29, x3, 0
    lui x30, 0x1000
    addi x30, x30, 0
    beq x29, x30, ok_2513
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2513:
# TEST 170: SRLI shift=16
    lui x28, 0x0
    addi x28, x28, 170
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srli x3, x1, 16
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, 0
    beq x29, x30, ok_2526
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2526:
# TEST 171: SRLI shift=31
    lui x28, 0x0
    addi x28, x28, 171
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srli x3, x1, 31
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_2539
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2539:
# TEST 172: SRAI shift=0
    lui x28, 0x0
    addi x28, x28, 172
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srai x3, x1, 0
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 5
    beq x29, x30, ok_2552
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2552:
# TEST 173: SRAI shift=1
    lui x28, 0x0
    addi x28, x28, 173
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srai x3, x1, 1
    addi x29, x3, 0
    lui x30, 0xc0000
    addi x30, x30, 2
    beq x29, x30, ok_2565
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2565:
# TEST 174: SRAI shift=7
    lui x28, 0x0
    addi x28, x28, 174
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srai x3, x1, 7
    addi x29, x3, 0
    lui x30, 0xff000
    addi x30, x30, 0
    beq x29, x30, ok_2578
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2578:
# TEST 175: SRAI shift=16
    lui x28, 0x0
    addi x28, x28, 175
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srai x3, x1, 16
    addi x29, x3, 0
    lui x30, 0xffff8
    addi x30, x30, 0
    beq x29, x30, ok_2591
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2591:
# TEST 176: SRAI shift=31
    lui x28, 0x0
    addi x28, x28, 176
    sw x28, 4(x0)
    lui x1, 0x80000
    addi x1, x1, 5
    srai x3, x1, 31
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_2604
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2604:
# TEST 177: LUI 00000
    lui x28, 0x0
    addi x28, x28, 177
    sw x28, 4(x0)
    lui x3, 0x0
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2615
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2615:
# TEST 178: AUIPC 00000
    lui x28, 0x0
    addi x28, x28, 178
    sw x28, 4(x0)
    auipc x3, 0x0
    addi x29, x3, 0
    lui x30, 0x3
    addi x30, x30, -1800
    beq x29, x30, ok_2626
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2626:
# TEST 179: LUI 00001
    lui x28, 0x0
    addi x28, x28, 179
    sw x28, 4(x0)
    lui x3, 0x1
    addi x29, x3, 0
    lui x30, 0x1
    addi x30, x30, 0
    beq x29, x30, ok_2637
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2637:
# TEST 180: AUIPC 00001
    lui x28, 0x0
    addi x28, x28, 180
    sw x28, 4(x0)
    auipc x3, 0x1
    addi x29, x3, 0
    lui x30, 0x4
    addi x30, x30, -1712
    beq x29, x30, ok_2648
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2648:
# TEST 181: LUI 80000
    lui x28, 0x0
    addi x28, x28, 181
    sw x28, 4(x0)
    lui x3, 0x80000
    addi x29, x3, 0
    lui x30, 0x80000
    addi x30, x30, 0
    beq x29, x30, ok_2659
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2659:
# TEST 182: AUIPC 80000
    lui x28, 0x0
    addi x28, x28, 182
    sw x28, 4(x0)
    auipc x3, 0x80000
    addi x29, x3, 0
    lui x30, 0x80003
    addi x30, x30, -1624
    beq x29, x30, ok_2670
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2670:
# TEST 183: LUI FFFFF
    lui x28, 0x0
    addi x28, x28, 183
    sw x28, 4(x0)
    lui x3, 0xfffff
    addi x29, x3, 0
    lui x30, 0xfffff
    addi x30, x30, 0
    beq x29, x30, ok_2681
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2681:
# TEST 184: AUIPC FFFFF
    lui x28, 0x0
    addi x28, x28, 184
    sw x28, 4(x0)
    auipc x3, 0xfffff
    addi x29, x3, 0
    lui x30, 0x2
    addi x30, x30, -1536
    beq x29, x30, ok_2692
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2692:
# TEST 185: EX/MEM forwarding to both operands
    lui x28, 0x0
    addi x28, x28, 185
    sw x28, 4(x0)
    addi x1, x0, 7
    add x3, x1, x1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 14
    beq x29, x30, ok_2704
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2704:
# TEST 186: MEM/WB forwarding to both operands
    lui x28, 0x0
    addi x28, x28, 186
    sw x28, 4(x0)
    addi x1, x0, 9
    addi x0, x0, 0
    add x3, x1, x1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 18
    beq x29, x30, ok_2717
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2717:
# TEST 187: WB-to-ID bypass both ports
    lui x28, 0x0
    addi x28, x28, 187
    sw x28, 4(x0)
    addi x1, x0, 11
    addi x0, x0, 0
    addi x0, x0, 0
    add x3, x1, x1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 22
    beq x29, x30, ok_2731
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2731:
# TEST 188: Newest matching producer priority
    lui x28, 0x0
    addi x28, x28, 188
    sw x28, 4(x0)
    addi x1, x0, 3
    addi x1, x1, 4
    add x3, x1, x1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 14
    beq x29, x30, ok_2744
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2744:
# TEST 189: x0 is never a forwarding producer
    lui x28, 0x0
    addi x28, x28, 189
    sw x28, 4(x0)
    addi x0, x0, 99
    add x3, x0, x0
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_2756
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2756:
# TEST 190: Store data forwarded from EX/MEM
    lui x28, 0x0
    addi x28, x28, 190
    sw x28, 4(x0)
    addi x1, x0, 73
    sw x1, 256(x0)
    lw x3, 256(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 73
    beq x29, x30, ok_2769
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2769:
# TEST 191: Store data forwarded from MEM/WB
    lui x28, 0x0
    addi x28, x28, 191
    sw x28, 4(x0)
    addi x1, x0, 74
    addi x0, x0, 0
    sw x1, 260(x0)
    lw x3, 260(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 74
    beq x29, x30, ok_2783
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2783:
# TEST 192: Load-use add
    lui x28, 0x0
    addi x28, x28, 192
    sw x28, 4(x0)
    lw x1, 256(x0)
    add x3, x1, x1
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 146
    beq x29, x30, ok_2795
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2795:
# TEST 193: Load-use addi
    lui x28, 0x0
    addi x28, x28, 193
    sw x28, 4(x0)
    lw x1, 256(x0)
    addi x3, x1, 5
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 78
    beq x29, x30, ok_2807
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2807:
# TEST 194: Load-to-store data
    lui x28, 0x0
    addi x28, x28, 194
    sw x28, 4(x0)
    lw x1, 256(x0)
    sw x1, 264(x0)
    lw x3, 264(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 73
    beq x29, x30, ok_2820
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2820:
# TEST 195: Load-to-store address
    lui x28, 0x0
    addi x28, x28, 195
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 300
    sw x1, 268(x0)
    lw x2, 268(x0)
    sw x1, 0(x2)
    lw x3, 300(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 300
    beq x29, x30, ok_2836
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2836:
# TEST 196: False dependency ADDI immediate bits resemble rs2
    lui x28, 0x0
    addi x28, x28, 196
    sw x28, 4(x0)
    lw x5, 256(x0)
    addi x3, x0, 5
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 5
    beq x29, x30, ok_2848
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2848:
# TEST 197: Load into x0 followed by x0 consumer
    lui x28, 0x0
    addi x28, x28, 197
    sw x28, 4(x0)
    lw x0, 256(x0)
    addi x3, x0, 7
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 7
    beq x29, x30, ok_2860
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2860:
# TEST 198: SB/LB/LBU lane=0 value=7F
    lui x28, 0x0
    addi x28, x28, 198
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 127
    sb x2, 512(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11223
    addi x30, x30, 895
    beq x29, x30, ok_2877
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2877:
    lb x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_2885
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2885:
    lbu x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_2893
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2893:
# TEST 199: SB/LB/LBU lane=0 value=80
    lui x28, 0x0
    addi x28, x28, 199
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 128
    sb x2, 512(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11223
    addi x30, x30, 896
    beq x29, x30, ok_2910
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2910:
    lb x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -128
    beq x29, x30, ok_2918
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2918:
    lbu x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 128
    beq x29, x30, ok_2926
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2926:
# TEST 200: SB/LB/LBU lane=0 value=FF
    lui x28, 0x0
    addi x28, x28, 200
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 255
    sb x2, 512(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11223
    addi x30, x30, 1023
    beq x29, x30, ok_2943
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2943:
    lb x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_2951
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2951:
    lbu x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 255
    beq x29, x30, ok_2959
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2959:
# TEST 201: SB/LB/LBU lane=1 value=7F
    lui x28, 0x0
    addi x28, x28, 201
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 127
    sb x2, 513(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11228
    addi x30, x30, -188
    beq x29, x30, ok_2976
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2976:
    lb x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_2984
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2984:
    lbu x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_2992
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_2992:
# TEST 202: SB/LB/LBU lane=1 value=80
    lui x28, 0x0
    addi x28, x28, 202
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 128
    sb x2, 513(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11228
    addi x30, x30, 68
    beq x29, x30, ok_3009
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3009:
    lb x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -128
    beq x29, x30, ok_3017
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3017:
    lbu x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 128
    beq x29, x30, ok_3025
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3025:
# TEST 203: SB/LB/LBU lane=1 value=FF
    lui x28, 0x0
    addi x28, x28, 203
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 255
    sb x2, 513(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11230
    addi x30, x30, -188
    beq x29, x30, ok_3042
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3042:
    lb x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_3050
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3050:
    lbu x3, 513(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 255
    beq x29, x30, ok_3058
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3058:
# TEST 204: SB/LB/LBU lane=2 value=7F
    lui x28, 0x0
    addi x28, x28, 204
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 127
    sb x2, 514(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x117f3
    addi x30, x30, 836
    beq x29, x30, ok_3075
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3075:
    lb x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_3083
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3083:
    lbu x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_3091
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3091:
# TEST 205: SB/LB/LBU lane=2 value=80
    lui x28, 0x0
    addi x28, x28, 205
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 128
    sb x2, 514(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11803
    addi x30, x30, 836
    beq x29, x30, ok_3108
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3108:
    lb x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -128
    beq x29, x30, ok_3116
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3116:
    lbu x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 128
    beq x29, x30, ok_3124
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3124:
# TEST 206: SB/LB/LBU lane=2 value=FF
    lui x28, 0x0
    addi x28, x28, 206
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 255
    sb x2, 514(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x11ff3
    addi x30, x30, 836
    beq x29, x30, ok_3141
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3141:
    lb x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_3149
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3149:
    lbu x3, 514(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 255
    beq x29, x30, ok_3157
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3157:
# TEST 207: SB/LB/LBU lane=3 value=7F
    lui x28, 0x0
    addi x28, x28, 207
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 127
    sb x2, 515(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x7f223
    addi x30, x30, 836
    beq x29, x30, ok_3174
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3174:
    lb x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_3182
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3182:
    lbu x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 127
    beq x29, x30, ok_3190
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3190:
# TEST 208: SB/LB/LBU lane=3 value=80
    lui x28, 0x0
    addi x28, x28, 208
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 128
    sb x2, 515(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0x80223
    addi x30, x30, 836
    beq x29, x30, ok_3207
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3207:
    lb x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -128
    beq x29, x30, ok_3215
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3215:
    lbu x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 128
    beq x29, x30, ok_3223
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3223:
# TEST 209: SB/LB/LBU lane=3 value=FF
    lui x28, 0x0
    addi x28, x28, 209
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 512(x0)
    lui x2, 0x0
    addi x2, x2, 255
    sb x2, 515(x0)
    lw x3, 512(x0)
    addi x29, x3, 0
    lui x30, 0xff223
    addi x30, x30, 836
    beq x29, x30, ok_3240
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3240:
    lb x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_3248
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3248:
    lbu x3, 515(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 255
    beq x29, x30, ok_3256
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3256:
# TEST 210: SH/LH/LHU offset=0 value=7FFF
    lui x28, 0x0
    addi x28, x28, 210
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x8
    addi x2, x2, -1
    sh x2, 520(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x11228
    addi x30, x30, -1
    beq x29, x30, ok_3273
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3273:
    lh x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, -1
    beq x29, x30, ok_3281
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3281:
    lhu x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, -1
    beq x29, x30, ok_3289
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3289:
# TEST 211: SH/LH/LHU offset=0 value=8000
    lui x28, 0x0
    addi x28, x28, 211
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x8
    addi x2, x2, 0
    sh x2, 520(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x11228
    addi x30, x30, 0
    beq x29, x30, ok_3306
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3306:
    lh x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0xffff8
    addi x30, x30, 0
    beq x29, x30, ok_3314
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3314:
    lhu x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, 0
    beq x29, x30, ok_3322
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3322:
# TEST 212: SH/LH/LHU offset=0 value=FFFF
    lui x28, 0x0
    addi x28, x28, 212
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x10
    addi x2, x2, -1
    sh x2, 520(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x11230
    addi x30, x30, -1
    beq x29, x30, ok_3339
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3339:
    lh x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_3347
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3347:
    lhu x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x10
    addi x30, x30, -1
    beq x29, x30, ok_3355
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3355:
# TEST 213: SH/LH/LHU offset=2 value=7FFF
    lui x28, 0x0
    addi x28, x28, 213
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x8
    addi x2, x2, -1
    sh x2, 522(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x7fff3
    addi x30, x30, 836
    beq x29, x30, ok_3372
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3372:
    lh x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, -1
    beq x29, x30, ok_3380
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3380:
    lhu x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, -1
    beq x29, x30, ok_3388
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3388:
# TEST 214: SH/LH/LHU offset=2 value=8000
    lui x28, 0x0
    addi x28, x28, 214
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x8
    addi x2, x2, 0
    sh x2, 522(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0x80003
    addi x30, x30, 836
    beq x29, x30, ok_3405
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3405:
    lh x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0xffff8
    addi x30, x30, 0
    beq x29, x30, ok_3413
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3413:
    lhu x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0x8
    addi x30, x30, 0
    beq x29, x30, ok_3421
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3421:
# TEST 215: SH/LH/LHU offset=2 value=FFFF
    lui x28, 0x0
    addi x28, x28, 215
    sw x28, 4(x0)
    lui x1, 0x11223
    addi x1, x1, 836
    sw x1, 520(x0)
    lui x2, 0x10
    addi x2, x2, -1
    sh x2, 522(x0)
    lw x3, 520(x0)
    addi x29, x3, 0
    lui x30, 0xffff3
    addi x30, x30, 836
    beq x29, x30, ok_3438
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3438:
    lh x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, -1
    beq x29, x30, ok_3446
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3446:
    lhu x3, 522(x0)
    addi x29, x3, 0
    lui x30, 0x10
    addi x30, x30, -1
    beq x29, x30, ok_3454
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3454:
# TEST 216: Distinct word addresses / byte-to-word conversion
    lui x28, 0x0
    addi x28, x28, 216
    sw x28, 4(x0)
    lui x1, 0x12345
    addi x1, x1, 1656
    sw x1, 768(x0)
    lui x1, 0x89abd
    addi x1, x1, -529
    sw x1, 772(x0)
    lui x1, 0xdeadc
    addi x1, x1, -273
    sw x1, 776(x0)
    lw x3, 768(x0)
    addi x29, x3, 0
    lui x30, 0x12345
    addi x30, x30, 1656
    beq x29, x30, ok_3474
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3474:
    lw x3, 772(x0)
    addi x29, x3, 0
    lui x30, 0x89abd
    addi x30, x30, -529
    beq x29, x30, ok_3482
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3482:
    lw x3, 776(x0)
    addi x29, x3, 0
    lui x30, 0xdeadc
    addi x30, x30, -273
    beq x29, x30, ok_3490
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3490:
# TEST 217: Negative memory offset
    lui x28, 0x0
    addi x28, x28, 217
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 800
    lui x2, 0xcafec
    addi x2, x2, -1346
    sw x2, -4(x1)
    lw x3, -4(x1)
    addi x29, x3, 0
    lui x30, 0xcafec
    addi x30, x30, -1346
    beq x29, x30, ok_3506
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3506:
# TEST 218: BEQ 00000007,00000007 expected=1
    lui x28, 0x0
    addi x28, x28, 218
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    beq x1, x2, branch_3519
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3519:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3525
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3525:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3533
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3533:
# TEST 219: BEQ 00000001,00000002 expected=0
    lui x28, 0x0
    addi x28, x28, 219
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    beq x1, x2, branch_3546
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3546:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3552
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3552:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 2
    beq x29, x30, ok_3560
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3560:
# TEST 220: BEQ 00000002,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 220
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    beq x1, x2, branch_3573
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3573:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3579
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3579:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_3587
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3587:
# TEST 221: BEQ FFFFFFFF,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 221
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    beq x1, x2, branch_3600
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3600:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3606
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3606:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_3614
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3614:
# TEST 222: BEQ 80000000,00000000 expected=0
    lui x28, 0x0
    addi x28, x28, 222
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    beq x1, x2, branch_3627
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3627:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3633
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3633:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3641
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3641:
# TEST 223: BNE 00000007,00000007 expected=0
    lui x28, 0x0
    addi x28, x28, 223
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    bne x1, x2, branch_3654
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3654:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3660
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3660:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 7
    beq x29, x30, ok_3668
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3668:
# TEST 224: BNE 00000001,00000002 expected=1
    lui x28, 0x0
    addi x28, x28, 224
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    bne x1, x2, branch_3681
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3681:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3687
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3687:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3695
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3695:
# TEST 225: BNE 00000002,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 225
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    bne x1, x2, branch_3708
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3708:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3714
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3714:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3722
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3722:
# TEST 226: BNE FFFFFFFF,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 226
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    bne x1, x2, branch_3735
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3735:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3741
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3741:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3749
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3749:
# TEST 227: BNE 80000000,00000000 expected=1
    lui x28, 0x0
    addi x28, x28, 227
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    bne x1, x2, branch_3762
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3762:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3768
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3768:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3776
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3776:
# TEST 228: BLT 00000007,00000007 expected=0
    lui x28, 0x0
    addi x28, x28, 228
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    blt x1, x2, branch_3789
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3789:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3795
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3795:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 7
    beq x29, x30, ok_3803
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3803:
# TEST 229: BLT 00000001,00000002 expected=1
    lui x28, 0x0
    addi x28, x28, 229
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    blt x1, x2, branch_3816
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3816:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3822
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3822:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3830
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3830:
# TEST 230: BLT 00000002,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 230
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    blt x1, x2, branch_3843
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3843:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3849
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3849:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_3857
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3857:
# TEST 231: BLT FFFFFFFF,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 231
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    blt x1, x2, branch_3870
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3870:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3876
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3876:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3884
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3884:
# TEST 232: BLT 80000000,00000000 expected=1
    lui x28, 0x0
    addi x28, x28, 232
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    blt x1, x2, branch_3897
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3897:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3903
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3903:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3911
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3911:
# TEST 233: BGE 00000007,00000007 expected=1
    lui x28, 0x0
    addi x28, x28, 233
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    bge x1, x2, branch_3924
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3924:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3930
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3930:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3938
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3938:
# TEST 234: BGE 00000001,00000002 expected=0
    lui x28, 0x0
    addi x28, x28, 234
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    bge x1, x2, branch_3951
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3951:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_3957
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3957:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 2
    beq x29, x30, ok_3965
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3965:
# TEST 235: BGE 00000002,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 235
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    bge x1, x2, branch_3978
    addi x3, x0, 99
    sw x2, 900(x0)
branch_3978:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3984
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3984:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_3992
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_3992:
# TEST 236: BGE FFFFFFFF,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 236
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    bge x1, x2, branch_4005
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4005:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4011
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4011:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_4019
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4019:
# TEST 237: BGE 80000000,00000000 expected=0
    lui x28, 0x0
    addi x28, x28, 237
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    bge x1, x2, branch_4032
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4032:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4038
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4038:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4046
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4046:
# TEST 238: BLTU 00000007,00000007 expected=0
    lui x28, 0x0
    addi x28, x28, 238
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    bltu x1, x2, branch_4059
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4059:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4065
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4065:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 7
    beq x29, x30, ok_4073
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4073:
# TEST 239: BLTU 00000001,00000002 expected=1
    lui x28, 0x0
    addi x28, x28, 239
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    bltu x1, x2, branch_4086
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4086:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4092
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4092:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4100
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4100:
# TEST 240: BLTU 00000002,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 240
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    bltu x1, x2, branch_4113
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4113:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4119
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4119:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_4127
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4127:
# TEST 241: BLTU FFFFFFFF,00000001 expected=0
    lui x28, 0x0
    addi x28, x28, 241
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    bltu x1, x2, branch_4140
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4140:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4146
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4146:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 1
    beq x29, x30, ok_4154
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4154:
# TEST 242: BLTU 80000000,00000000 expected=0
    lui x28, 0x0
    addi x28, x28, 242
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    bltu x1, x2, branch_4167
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4167:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4173
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4173:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4181
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4181:
# TEST 243: BGEU 00000007,00000007 expected=1
    lui x28, 0x0
    addi x28, x28, 243
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 7
    lui x2, 0x0
    addi x2, x2, 7
    bgeu x1, x2, branch_4194
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4194:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4200
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4200:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4208
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4208:
# TEST 244: BGEU 00000001,00000002 expected=0
    lui x28, 0x0
    addi x28, x28, 244
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 1
    lui x2, 0x0
    addi x2, x2, 2
    bgeu x1, x2, branch_4221
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4221:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 99
    beq x29, x30, ok_4227
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4227:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 2
    beq x29, x30, ok_4235
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4235:
# TEST 245: BGEU 00000002,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 245
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, 2
    lui x2, 0x0
    addi x2, x2, 1
    bgeu x1, x2, branch_4248
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4248:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4254
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4254:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4262
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4262:
# TEST 246: BGEU FFFFFFFF,00000001 expected=1
    lui x28, 0x0
    addi x28, x28, 246
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x0
    addi x1, x1, -1
    lui x2, 0x0
    addi x2, x2, 1
    bgeu x1, x2, branch_4275
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4275:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4281
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4281:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4289
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4289:
# TEST 247: BGEU 80000000,00000000 expected=1
    lui x28, 0x0
    addi x28, x28, 247
    sw x28, 4(x0)
    addi x3, x0, 0
    sw x0, 900(x0)
    lui x1, 0x80000
    addi x1, x1, 0
    lui x2, 0x0
    addi x2, x2, 0
    bgeu x1, x2, branch_4302
    addi x3, x0, 99
    sw x2, 900(x0)
branch_4302:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4308
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4308:
    lw x4, 900(x0)
    addi x29, x4, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4316
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4316:
# TEST 248: Load-forwarded branch operands
    lui x28, 0x0
    addi x28, x28, 248
    sw x28, 4(x0)
    lui x1, 0x0
    addi x1, x1, 17
    sw x1, 904(x0)
    lw x2, 904(x0)
    beq x2, x1, loadbranch
    jal x0, FAIL
    addi x0, x0, 0
loadbranch:
    addi x29, x2, 0
    lui x30, 0x0
    addi x30, x30, 17
    beq x29, x30, ok_4333
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4333:
# TEST 249: Backward branch loop
    lui x28, 0x0
    addi x28, x28, 249
    sw x28, 4(x0)
    addi x1, x0, 5
    addi x2, x0, 0
loop:
    addi x2, x2, 3
    addi x1, x1, -1
    bne x1, x0, loop
    addi x29, x2, 0
    lui x30, 0x0
    addi x30, x30, 15
    beq x29, x30, ok_4348
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4348:
# TEST 250: JAL link and wrong-path suppression
    lui x28, 0x0
    addi x28, x28, 250
    sw x28, 4(x0)
    addi x3, x0, 0
    jal x10, jal_target
    addi x3, x0, 99
    sw x10, 900(x0)
jal_target:
    add x11, x10, x0
    addi x29, x11, 0
    lui x30, 0x4
    addi x30, x30, 1044
    beq x29, x30, ok_4363
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4363:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4370
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4370:
# TEST 251: JALR odd target bit0 clearing, forwarded base and link
    lui x28, 0x0
    addi x28, x28, 251
    sw x28, 4(x0)
    auipc x5, 0x0
    addi x5, x5, 21
    jalr x10, 0(x5)
    addi x3, x0, 99
    sw x10, 900(x0)
jalr_target:
    add x11, x10, x0
    addi x29, x11, 0
    lui x30, 0x4
    addi x30, x30, 1136
    beq x29, x30, ok_4386
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4386:
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 0
    beq x29, x30, ok_4393
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4393:
# TEST 252: FENCE sequencing smoke (not a memory-ordering proof)
    lui x28, 0x0
    addi x28, x28, 252
    sw x28, 4(x0)
    fence iorw, iorw
    addi x3, x0, 42
    addi x29, x3, 0
    lui x30, 0x0
    addi x30, x30, 42
    beq x29, x30, ok_4405
    jal x0, FAIL
    addi x0, x0, 0
    addi x0, x0, 0
ok_4405:
    lui x31, 0x600d6
    addi x31, x31, 13
    sw x31, 0(x0)
    sw x28, 4(x0)
    sw x0, 8(x0)
    sw x0, 12(x0)
PASS:
    jal x0, PASS
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
FAIL:
    lui x31, 0xbad00
    addi x31, x31, 1
    sw x31, 0(x0)
    sw x28, 4(x0)
    sw x29, 8(x0)
    sw x30, 12(x0)
FAIL_LOOP:
    jal x0, FAIL_LOOP
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
    addi x0, x0, 0
