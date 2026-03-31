/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Assembler.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include "SymbolTable.hpp"
#include "Instruction.hpp"
#include <vector>
#include <string>
#include <cstdint>

using namespace std;

// The Assembler class controls the entire two-pass assembly process
// and produces the machine code for each instruction.
class Assembler {

private:
    SymbolTable symbols;
    vector<Instruction> instructionSet;
    vector<int32_t> machineCode;

    void pass1(const string& filename);
    void pass2(const string& filename);

    int32_t encode(int opcode, int operand);

    void writeErrors(const string& filename);       
    void writeObjectFile(const string& filename);  

public:
    Assembler();
    void assemble(const string& filename);
};