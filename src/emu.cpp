/*****************************************************************************
TITLE: Claims
AUTHOR: Anmol Agarwal (2402CS02)
Declaration of Authorship
This emu.cpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna
*****************************************************************************/

#include "Emulator.hpp"
#include <fstream>
#include <iostream>
#include <stdexcept>
#include "Error.hpp"
#include <thread>
#include <chrono>
#include <iomanip>
#include <atomic>
#include <cstdlib>
#include <vector>
#include <string>
using namespace std;

Emulator::Emulator() {
    A = 0;
    B = 0;
    PC = 0;
    SP = 0;

    memory.resize(10000, 0);   // Simple memory size
}


//Load object file into memory
void Emulator::loadObjectFile(const string& filename) {

    ifstream file(filename, ios::binary);
    if (!file)
        throw runtime_error("Cannot open object file.");

    int32_t instruction;
    int index = 0;

    while (file.read(reinterpret_cast<char*>(&instruction),
                     sizeof(int32_t))) {

        if (index >= static_cast<int>(memory.size()))
            throw runtime_error("Program too large for memory.");
        

        memory[index++] = instruction;
    }

    file.close();
}

//Run program (Fetch-Decode-Execute)
void Emulator::run(ofstream &log) {

    bool running = true;

    try {
        log << "\nInitial State:\n";
        for (size_t i = 0; i < 200; i++) {
            log << hex << setw(8) << setfill('0') << i << " "
                << hex << setw(8) << setfill('0') << memory[i] << endl;
        }

        while (running) {

            if (PC < 0 || PC >= static_cast<int>(memory.size())) {
                logError("PC out of bounds", PC);
                running = false;
                break;
            }

            int32_t instruction = memory[PC++];

            int opcode = instruction & 0xFF;
            int operand = instruction >> 8;

            switch (opcode) {

                case 0: // ldc
                    B = A;
                    A = operand;
                    break;

                case 1: // adc
                    A = A + operand;
                    break;

                case 2: // ldl
                    B = A;
                    A = memory[SP + operand];
                    break;

                case 3: // stl
                    memory[SP + operand] = A;
                    A = B;
                    break;

                case 4: // ldnl
                    A = memory[A + operand];
                    break;

                case 5: // stnl
                    memory[A + operand] = B;
                    break;

                case 6: // add
                    A = B + A;
                    break;

                case 7: // sub
                    A = B - A;
                    break;

                case 8: // shl
                    A = B << A;
                    break;

                case 9: // shr
                    A = B >> A;
                    break;

                case 10: // adj
                    SP = SP + operand;
                    break;

                case 11: // a2sp
                    SP = A;
                    A = B;
                    break;

                case 12: // sp2a
                    B = A;
                    A = SP;
                    break;

                case 13: // call
                    B = A;
                    A = PC;
                    PC = PC + operand;
                    break;

                case 14: // return
                    PC = A;
                    A = B;
                    break;

                case 15: // brz
                    if (A == 0)
                        PC = PC + operand;
                    break;

                case 16: // brlz
                    if (A < 0)
                        PC = PC + operand;
                    break;

                case 17: // br
                    PC = PC + operand;
                    break;

                case 18: // HALT
                    running = false;
                    break;

                default:
                    logError("Invalid opcode " + to_string(opcode), PC - 1);
                    throw runtime_error("Invalid opcode encountered.");
            }
        }

        log << "\nProgram executed successfully\n";
        
        // Output registers for the UI to update
        log << "REGISTER A: " << hex << setw(8) << setfill('0') << A << endl;
        log << "REGISTER B: " << hex << setw(8) << setfill('0') << B << endl;
        log << "REGISTER PC: " << hex << setw(8) << setfill('0') << PC << endl;
        log << "REGISTER SP: " << hex << setw(8) << setfill('0') << SP << endl;

        log << "\nFinal State:\n";
        for (size_t i = 0; i < 200; i++) {
            log << hex << setw(8) << setfill('0') << i << " "
                << hex << setw(8) << setfill('0') << memory[i] << endl;
        }
    }
    catch (const exception &e) {        
        logError(e.what(), 0);
    }
}

atomic<bool> finished(false);
ofstream* globalLog = nullptr;

void watchdog()
{
    this_thread::sleep_for(chrono::seconds(5));

    if(!finished)
    {
        logError("Time limit exceeded", 0);
        if(globalLog && globalLog->is_open()) {
            for (const auto& err : errors) {
                *globalLog << err << endl;
            }
            globalLog->flush();
        }
        exit(1);
    }
}

int main(int argc, char* argv[]) {

    if(argc < 2) {
        ofstream log("output.log");
        log << "Error: Usage: ./emu <objectfile>\n";
        log.close();
        return 1;
    }

    string inputFile = argv[1];
    string base = inputFile.substr(0, inputFile.find_last_of('.'));
    string logFile = base + ".log";
    
    ifstream file(inputFile);
    if(!file){
        return 1; 
    }

    ofstream log(logFile);
    globalLog = &log;

    try {

        Emulator emu;

        log << "Loading program: " << inputFile << endl;

        emu.loadObjectFile(inputFile);
        
        log << "Running program...\n" << flush;

        thread timer(watchdog);
        emu.run(log);
        finished = true;          
        timer.join();

        log << "Program finished successfully.\n";
    }

    catch(const exception& e) {
        logError(e.what(), 0);
    }

    if (!errors.empty()) {
        for (const auto& err : errors) {
            log << err << endl;
        }
        log.close();
        return 1;
    }

    log.close();
    return 0;
}