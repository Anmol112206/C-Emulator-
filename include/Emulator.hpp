/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This Emulator.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#pragma once
#include <vector>
#include <string>
#include <cstdint>
using namespace std;

//Structure to represent the state of the emulator, including registers and memory. 
class Emulator {
private:
    int32_t A, B, PC, SP;
    vector<int32_t> memory; 

public:
    Emulator();
    void loadObjectFile(const string& filename);
    void run(ofstream &log);
};