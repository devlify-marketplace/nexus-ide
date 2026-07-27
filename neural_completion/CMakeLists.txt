cmake_minimum_required(VERSION 3.20)
project(nexus_neural_completion CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_neural_completion_static STATIC
    src/neural_completion_engine.cpp
)

add_executable(test_milestone212_neural_completion
    tests/test_milestone212_neural_completion.cpp
)

target_link_libraries(test_milestone212_neural_completion PRIVATE nexus_neural_completion_static)
