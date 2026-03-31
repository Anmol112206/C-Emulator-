/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This asm.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/


#include "Assembler.hpp"
#include "Parser.hpp"
#include "Utils.hpp"
#include "Error.hpp"
#include <fstream>
#include <iomanip>
#include <iostream>
using namespace std;


//Defining all the instructions and their properties in the constructor of the Assembler class. 
//This will be used for both passes to identify instructions and their opcodes.
Assembler::Assembler() {
    instructionSet = {
        {"ldc", 0, true, false},
        {"adc", 1, true, false},
        {"ldl", 2, true, false},
        {"stl", 3, true, false},
        {"ldnl", 4, true, false},
        {"stnl", 5, true, false},
        {"add", 6, false, false},
        {"sub", 7, false, false},
        {"shl", 8, false, false},
        {"shr", 9, false, false},
        {"adj", 10, true, false},
        {"a2sp", 11, false, false},
        {"sp2a", 12, false, false},
        {"call", 13, true, true},
        {"return", 14, false, false},
        {"brz", 15, true, true},
        {"brlz", 16, true, true},
        {"br", 17, true, true},
        {"halt", 18, false, false}
    };
}


//Entry point for assembling a file
void Assembler::assemble(const string& filename) {
    pass1(filename);
    pass2(filename);

    if(!errors.empty()) {
        writeErrors(filename);
        return;
    }

    writeObjectFile(filename);
}

//PASS 1 – Build Symbol Table
void Assembler::pass1(const string& filename) {
    
    //Input the file for reading
    ifstream file(filename);
    if (!file) {
        logError("Cannot open input file", 0);
        return;
    }

    string line;
    int lineNumber = 0;
    int PC = 0;

    while (getline(file, line)) {
        lineNumber++;

        ParsedLine parsed = Parser::parse(line, lineNumber);

        if (parsed.mnemonic == "set") {
            // SET directive assigns a specific value to the label, not the PC
            if (parsed.label.empty()) {
                logError("SET directive requires a label", lineNumber);
                continue;
            }
            else if(!Utils::isValidLabel(parsed.label)){
                logError("Invalid label " + parsed.label, lineNumber);
                continue;
            }

            int value = 0;
            if (!Utils::parseNumber(parsed.operand, value)) {
                logError("Invalid number " + parsed.operand, lineNumber);
                value = 0;
            }
            symbols.addSymbol(parsed.label, value);
            
        }
        else if(parsed.mnemonic == "data"){
            // Handle DATA pseudo instruction
            if (parsed.label.empty()) {
                logError("data directive requires a label", lineNumber);
                continue;
            }
            else if(!Utils::isValidLabel(parsed.label)){
                logError("Invalid label " + parsed.label, lineNumber);
                continue;
            }
            if(!symbols.addSymbol(parsed.label, PC)) {
                logError("Duplicate label " + parsed.label, lineNumber);
                continue;
            }

            stringstream ss(parsed.operand);
            string token;

            while (ss >> token) {

                int value = 0;

                if (!Utils::parseNumber(token, value)) {
                    logError("Invalid number " + token, lineNumber);
                    break;
                }
                PC++;
            }
        }
        else {
            if (!parsed.label.empty()) {
                if (!Utils::isValidLabel(parsed.label)){
                    logError("Invalid label " + parsed.label, lineNumber);
                    continue;
                }
                if (!symbols.addSymbol(parsed.label, PC)) {
                    logError("Duplicate label " + parsed.label, lineNumber);
                }
            }

            if (!parsed.mnemonic.empty()) {
                PC++;
            }
        }
    }

    file.close();
}

//PASS 2 – Generate Machine Code
void Assembler::pass2(const string& filename) {

    ifstream file(filename);
    if (!file) {
        logError("Cannot open input file", 0);
        return;
    }

    machineCode.clear();

    string line;
    int lineNumber = 0;
    int PC = 0;
    bool flag = false;

    string base = filename.substr(0, filename.find_last_of('.'));
    ofstream listing(base + ".lst");

    while (getline(file, line)) {
        lineNumber++;

        ParsedLine parsed = Parser::parse(line, lineNumber);

        if (parsed.mnemonic.empty())
            continue;

        
        if(parsed.mnemonic == "data"){
            if (parsed.label.empty()) {                
                continue;
            }
            else if(!Utils::isValidLabel(parsed.label)){
                continue;
            }

            stringstream ss(parsed.operand);
            string token;

            while (ss >> token) {

                int value = 0;

                if (!Utils::parseNumber(token, value)) {
                    break;
                }
                
                listing << hex << setw(8) << setfill('0') << PC << " "
                        << hex << setw(8) << setfill('0') << value << " "
                        << parsed.label << ": " 
                        << "data " << value << endl;
                        
                machineCode.push_back(value);
                PC++;
            }
            continue;
        }

        if(parsed.mnemonic == "set"){
            continue;
        }

        if(parsed.mnemonic == "halt"){
            flag = true;
        }
        
        if (!parsed.label.empty()) {
            listing << hex << setw(8) << setfill('0') << PC
                    << "          " << parsed.label << ":" << endl;
        }

        // Find instruction in instruction table
        Instruction* inst = nullptr;
        for (auto& i : instructionSet) {
            if (i.name == parsed.mnemonic) {
                inst = &i;
                break;
            }
        }

        if (!inst) {
            logError("Unknown instruction " + parsed.mnemonic, lineNumber);
            continue;
        }

        int operandValue = 0;

        if (inst->hasOperand) {
            //Operand can be a number or a label. If it's a label, we need to resolve it using the symbol table.
            int value = 0;
            if(parsed.operand.empty()){
                logError("Missing operand", lineNumber);
                continue;
            }
            else if (Utils::parseNumber(parsed.operand, value)) {
                operandValue = value;
            }
            else {
                if (!symbols.exists(parsed.operand)) {
                    logError("Undefined label " + parsed.operand, lineNumber);
                    operandValue = 0;
                    continue;
                }

                int labelAddress = symbols.getAddress(parsed.operand);
            
                if (inst->isBranch) {
                    operandValue = labelAddress - PC - 1;
                }
                else {
                    operandValue = labelAddress;
                }
            }
        }
        else{
            if(!parsed.operand.empty()){
                logError("Unexpected operand", lineNumber);
                continue;
            }
        }
        int32_t encoded = encode(inst->opcode, operandValue);

        listing << hex << setw(8) << setfill('0') << PC << " "
                << hex << setw(8) << setfill('0') << encoded << " "
                << parsed.mnemonic;

        if (!parsed.operand.empty())
            listing << " " << parsed.operand;

        listing << endl;
        
        machineCode.push_back(encoded);
        PC++;
    }

    if(!flag){
        logError("Halt is missing" , 0);
    }

    file.close();
    listing.close();
}

void Assembler::writeErrors(const string& filename){
    // Write errors in the logfile
    if (!errors.empty()) {
        string base = filename.substr(0, filename.find_last_of('.'));
        ofstream log(base + ".log");
        for (auto &e : errors)
            log << e << endl;
        return;
    }
}

void Assembler::writeObjectFile(const string& filename) {
    // Write object file in binary format
    string base = filename.substr(0, filename.find_last_of('.'));
    ofstream out(base + ".obj", ios::binary);
    for (auto code : machineCode) {
        out.write(reinterpret_cast<char*>(&code), sizeof(int32_t));
    }
    out.close();
    return;
}

//Encode instruction to 32 bits
int32_t Assembler::encode(int opcode, int operand) {
    return ((int32_t)(operand & 0xFFFFFF) << 8) | (opcode & 0xFF);
}


int main(int argc, char* argv[]) {    

    if (argc < 2) {
        ofstream log("output.log");
        log << "Error: Usage: ./asm <inputfile.asm>\n";
        log.close();
        return 1;
    }

    Assembler assembler;
    assembler.assemble(argv[1]);

    return 0;
}