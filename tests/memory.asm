; Name: Anmol Agarwal
; Roll No: 2402CS02
; Program: Memory dump check

br start

a: data 5
b: data 3

start:
        ldc a
        ldnl 0
        ldc b
        ldnl 0
        add
        halt