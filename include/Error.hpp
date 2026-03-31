/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Error.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <vector>
#include <string>
using namespace std;
extern vector<string> errors;

void logError(const string &msg,int lineNumber) ;