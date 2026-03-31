; Name: Anmol Agarwal
; Roll No: 2402CS02
; Program: Fibonacci 

ldc N 
a2sp
adj 1
ldc 0   
stl 0


fibo:
    ldc N 
    adc 1
    ldnl 0
    adc 1
    ldc N
    ldnl 0
    adc 1
    sub 
    brlz next

done :
    HALT

next:
    ldl 0
    adc 1
    ldnl N
    ldl 0
    adc 1
    add 

    ldl 0
    adc 2
    adc N 
    stnl 0

    ldl 0
    adc 1
    stl 0
    
    br fibo

N: data 25