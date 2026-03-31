/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Parser.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/


#include "Parser.hpp"
#include "Utils.hpp"
#include <sstream>
using namespace std;

ParsedLine Parser::parse(const string& line, int lineNumber) {

    ParsedLine result;
    result.lineNumber = lineNumber;
    result.label = "";
    result.mnemonic = "";
    result.operand = "";

    //Remove comments
    string clean = Utils::removeComment(line);

    //Trim whitespace
    clean = Utils::trim(clean);

    //If line is empty after trimming, return empty ParsedLine
    if (clean.empty()) {
        return result;
    }

    //Check for label (presence of ':')
    size_t colonPos = clean.find(':');

    if (colonPos != string::npos) {
        // Extract label
        result.label = Utils::trim(clean.substr(0, colonPos));

        // Remaining part after label
        clean = clean.substr(colonPos + 1);
        clean = Utils::trim(clean);
    }

    // If nothing remains after label, return
    if (clean.empty()) {
        return result;
    }

    //Extract mnemonic and operand
    istringstream iss(clean);
    iss >> result.mnemonic;

    // Convert mnemonic to lowercase
    result.mnemonic = Utils::toLower(result.mnemonic);

    // Extract operand if exists
    string operand;
    getline(iss, operand);
    result.operand = Utils::trim(operand);

    return result;
}