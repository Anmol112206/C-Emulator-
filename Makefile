#/*****************************************************
#TITLE: Claims
#AUTHOR: Anmol Agarwal (2402CS02)
#Declaration of Authorship
#This Emulator.hpp file, is part of the miniproject assignment of course CS2206 at CSE Dept. IIT Patna

# Compiler
CXX = g++

# Flags
CXXFLAGS = -std=c++17 -Wall -Wextra -pedantic -Iinclude

# Source files for assembler
ASM_SRCS = src/asm.cpp src/Parser.cpp src/Utils.cpp src/SymbolTable.cpp src/Error.cpp

# Source files for emulator
EMU_SRCS = src/emu.cpp src/Error.cpp

# Output executables
ASM_TARGET = asm
EMU_TARGET = emu

# Default rule
all: $(ASM_TARGET) $(EMU_TARGET)

# Build assembler
$(ASM_TARGET):
	$(CXX) $(CXXFLAGS) $(ASM_SRCS) -o $(ASM_TARGET)

# Build emulator
$(EMU_TARGET):
	$(CXX) $(CXXFLAGS) $(EMU_SRCS) -o $(EMU_TARGET)

run:
	./asm tests/prime_check.asm
	./emu tests/prime_check.obj

# Clean rule
clean:
	rm -f $(ASM_TARGET) $(EMU_TARGET)
	find . -name "*.obj" -delete
	find . -name "*.lst" -delete
	find . -name "*.log" -delete