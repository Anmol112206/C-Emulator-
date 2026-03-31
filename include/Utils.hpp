/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Utils.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <string>
#include <cstdlib>
using namespace std;

//Stores the reusable helper functions that are used across multiple files in the project.
namespace Utils {

    string trim(const string& str);

    string removeComment(const string& line);

    bool isValidLabel(const string& label);

    bool parseNumber(const string& str,int &value);

    string toLower(const string& str);
}