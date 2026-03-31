/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Utils.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#include "Utils.hpp"
#include "Error.hpp"
#include <algorithm>
#include <stdexcept>
using namespace std;    

namespace Utils {

//Trim whitespace from both ends of the string
string trim(const string& str) {
    size_t start = str.find_first_not_of(" \t\r\n");
    if (start == string::npos)
        return "";

    size_t end = str.find_last_not_of(" \t\r\n");
    return str.substr(start, end - start + 1);
}

//Remove comment starting with ';'
string removeComment(const string& line) {
    size_t pos = line.find(';');
    if (pos == string::npos)
        return line;

    return line.substr(0, pos);
}

//Check if label is valid: First character must be a letter, followed by letters or digits
bool isValidLabel(const string& label) {
    if (label.empty())
        return false;

    if (!isalpha(label[0]))
        return false;

    for (char c : label) {
        if (!isalnum(c))
            return false;
    }

    return true;
}

//Parse number (decimal, hex, octal)
bool parseNumber(const string& str, int& value) {

    char* end;
    long val = strtol(str.c_str(), &end, 0);

    if (*end != '\0')
        return false;

    value = static_cast<int>(val);
    return true;
}

//Convert string to lowercase
string toLower(const string& str) {
    string result = str;

    transform(result.begin(), result.end(), result.begin(),
                   [](unsigned char c) { return tolower(c); });

    return result;
}

}