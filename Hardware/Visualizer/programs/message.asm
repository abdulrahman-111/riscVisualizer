# C7 discussion demo | GNU RISC-V assembler | RV32I, no OS required
# Reset PC = 0x80000000. Code and strings share the same RAM image.
# s0 = UART base, s1 = received byte, s2 = current bit number.
# All subroutines are leaf functions. No stack or system calls are needed.
.section .text
.global _start
_start:
    lui s0, 0x10000             # 0x10000000, UART data register

banner:
    la a0, greeting
    jal ra, puts
prompt:
    la a0, ready
    jal ra, puts
receive:
    lbu t0, 5(s0)               # UART status bit 0 = RX data available
    andi t0, t0, 1
    beqz t0, receive
    lbu s1, 0(s0)               # Reading consumes one byte
    li t0, 13                   # Enter from Windows console
    beq s1, t0, banner
    li t0, 10                   # Line feed from a pipe
    beq s1, t0, banner
    li t0, 32
    bltu s1, t0, receive        # Skip non-printable input
    li t0, 127
    bgeu s1, t0, receive

    mv a0, s1
    jal ra, putc
    la a0, hex_label
    jal ra, puts
    srli a0, s1, 4              # High nibble, then low nibble
    jal ra, hex_digit
    andi a0, s1, 15
    jal ra, hex_digit
    la a0, bits_label
    jal ra, puts
    li s2, 7
bit_loop:
    srl a0, s1, s2              # Move selected bit to position zero
    andi a0, a0, 1
    addi a0, a0, 48             # Convert 0 or 1 to ASCII
    jal ra, putc
    addi s2, s2, -1
    bgez s2, bit_loop
    j prompt

# Convert a nibble to a printable digit and fall through to putc.
hex_digit:
    la t0, digits
    add t0, t0, a0
    lbu a0, 0(t0)
putc:
    lbu t0, 5(s0)               # UART status bit 5 = TX empty
    andi t0, t0, 32
    beqz t0, putc
    sb a0, 0(s0)
    ret

# Send the zero-terminated string at a0, polling before each byte.
puts:
    lbu t1, 0(a0)
    beqz t1, done
wait_tx:
    lbu t0, 5(s0)
    andi t0, t0, 32
    beqz t0, wait_tx
    sb t1, 0(s0)
    addi a0, a0, 1
    j puts
done:
    ret

greeting:
    .ascii "\r\n\r\n  C7  /  RISC-V RV32I                                  UART LIVE\r\n"
    .ascii "  --------------------------------------------------------------\r\n"
    .ascii "  OUR FAV COURSE IS COMPUTER ARCHITECTURE, WE ARE RISC TAKERS\r\n"
    .ascii "  --------------------------------------------------------------\r\n"
    .asciz "  Type a letter or digit to see its ASCII code. Try C and 7.\r\n  Enter = replay    Esc = exit\r\n"
ready:      .asciz "\r\n  Key > "
hex_label:  .asciz "     Hex  0x"
bits_label: .asciz "     Binary  "
digits:     .ascii "0123456789ABCDEF"
.balign 4, 0
