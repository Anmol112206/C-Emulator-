/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Instruction.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <string>
using namespace std;

// Structure to represent the type of instruction in the assembly language
struct Instruction {
    string name;
    int opcode;
    bool hasOperand;
    bool isBranch;
};