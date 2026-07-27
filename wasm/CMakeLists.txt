cmake_minimum_required(VERSION 3.20)
project(nexus_wasm CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_wasm_static STATIC
    src/wasm_security_manager.cpp
    src/wasm_compiler_toolchain.cpp
)

add_executable(test_milestone203_wasm_sandbox
    tests/test_milestone203_wasm_sandbox.cpp
)
target_link_libraries(test_milestone203_wasm_sandbox PRIVATE nexus_wasm_static)

add_executable(test_milestone204_wasm_compiler
    tests/test_milestone204_wasm_compiler.cpp
)
target_link_libraries(test_milestone204_wasm_compiler PRIVATE nexus_wasm_static)

