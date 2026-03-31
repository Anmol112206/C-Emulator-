/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Error.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/


#include "Error.hpp"
using namespace std;

vector<string>errors;

void logError(const string &msg,int lineNumber) {
    errors.push_back("Line " + to_string(lineNumber) + ": " + msg);
}