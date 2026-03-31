; Name: Anmol Agarwal
; Roll No: 2402CS02
; Program: Bubble Sort

        ldc array               ;A=46
        a2sp                    ;SP=46
        adj 12                  ;SP=60
        ldc count               ;A=10
        ldnl 0
        stl 0                   ;memory[60] = 10

outer:  ldl 0                   ;A=10
        adc -1                  ;A=9
        brlz done
        stl 0                   ;memory[60] = 9
        ldl 0
        stl 1                   ;memory[61] = 9

inner:  ldc array                ;A=47
        ldl 1                   ;B=47,A=9
        adc -1                  ;B=47,A=8
        stl 1
        ldl 1
        brlz outer

        add                     ;A=55,B=47
        ldnl 0                  ;A=6,B=47
        ldl 0                   ;A=9,B=6
        adc array                ;A=56,B=6
        ldnl  0                 ;B=6,A=9

        sub                     ;B=6,A=-3
        brlz inner

        ldl 0                   ;A=9,B=-3
        adc array                ;A=56
        ldnl 0                  ;A=10
        ldl 1                   ;A=8,B=10
        adc array                ;A=55,B=10
        ldnl 0
        stl 2                   ;memory[62] = 6, A=10
        ldl 1
        adc array
        stnl 0                  ;memory[55] = 10

        ldl 2
        ldl 0
        adc array
        stnl 0
        br inner

done:   halt

count:  data 10

array: data 5 2 8 1 9 3 7 4 6 10