/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This SymbolTable.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#include "SymbolTable.hpp"
using namespace std;

bool SymbolTable::addSymbol(const string& label, int address) {
    if (table.find(label) != table.end()) {
        return false;   //Check for the duplicate label
    }

    table[label] = address;
    return true;
}

bool SymbolTable::exists(const string& label) const {
    return table.find(label) != table.end();
}

int SymbolTable::getAddress(const string& label) const {
    auto it = table.find(label);

    if (it == table.end()) {
        return -1;
    }

    return it->second;
}