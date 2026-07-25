cmake_minimum_required(VERSION 3.15)
project(nexus_native_cpp VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

# Source files
set(SOURCES
    src/compiler.cpp
    src/terminal.cpp
    src/profiler.cpp
    src/logging.cpp
)

# Shared library
add_library(nexus_native_cpp SHARED ${SOURCES})

# OS specific terminal flags
if(UNIX)
    target_link_libraries(nexus_native_cpp util)
endif()
