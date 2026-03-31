/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Parser.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <string>
using namespace std;

//Structure to store the parsed components of a line of assembly code
struct ParsedLine {
    string label;
    string mnemonic;
    string operand;
    int lineNumber;
};

class Parser {
public:
    static ParsedLine parse(const string& line, int lineNumber);
};