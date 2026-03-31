; Name: Anmol Agarwal
; Roll No: 2402CS02
; Program: Prime_check

        ldc N        ; A = N

        ldnl 0         ;99991
        brz NOTPRIME
        brlz NOTPRIME

        ldc 1           ; A=1, B=99991
        sub             ; A = n - 1
        brz NOTPRIME

        ldc 2           ;A=2,B=99991
        ldc N 
        a2sp 
        adj 1
        ldc 2 
        stl 0           ; memory[SP] = 2
        ldc N 
        ldnl 0
        stl 1 

OUTER:
        ; check if i >= n → prime
        ldc N 
        ldnl 0        ;A=n
        ldl 0         ;A = i, B=n
        sub           ; A = n - i

        brlz PRIME    ; if n - i < 0 → i > n
        brz PRIME     ; if n - i == 0 → i == n

        ldc N 
        ldnl 0        ;A=n
        

DIVLOOP:
        ldl 1         ;A = temp
        ldl 0         ;A = i, B= temp
        sub           ;A = temp - i
        stl 1

        brz NOTPRIME ; if divisible → not prime
        brlz NEXT   ; if temp < 0 → not divisible

        br DIVLOOP

NEXT:
        ; i = i + 1
        ldc N 
        ldnl 0 
        stl 1 
        ldl 0
        ldc 1
        add
        stl 0

        br OUTER

NOTPRIME:
      ldc N 
      a2sp
      adj 3
      ldc 78
      stl 0
      ldc 79
      stl 1
      ldc 84
      stl 2
      ldc 32
      stl 3
      ldc 80
      stl 4
      ldc 82
      stl 5
      ldc 73
      stl 6
      ldc 77
      stl 7
      ldc 69
      stl 8 

      br END


PRIME:
    ldc N 
    a2sp
    adj 3

      ldc 80
      stl 0
      ldc 82
      stl 1
      ldc 73
      stl 2
      ldc 77
      stl 3
      ldc 69
      stl 4   
END:
        HALT

N: data 99991