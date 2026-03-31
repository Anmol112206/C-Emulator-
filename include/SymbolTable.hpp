/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This SymbolTable.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <unordered_map>
#include <string>
using namespace std;

//Structure to store labels and their corresponding addresses during the first pass of the assembler
class SymbolTable {
private:
    unordered_map<string, int> table;
public:
    bool addSymbol(const string& label, int address);
    bool exists(const string& label) const;
    int getAddress(const string& label) const;
};