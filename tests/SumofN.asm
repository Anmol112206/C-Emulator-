; Name: Anmol Agarwal
; Roll No: 2402CS02
; Program: SumofN

ldc N 
a2sp
adj 1

SumofN:
    ldl 0
    adc 1

    ldc N 
    ldnl 0
    adc 1

    sub
    brz stop

    ldl 0
    adc 1

    ldl 1
    add
    stl 1

    ldl 0
    adc 1
    stl 0
    br SumofN

stop:
    HALT

N: data 15