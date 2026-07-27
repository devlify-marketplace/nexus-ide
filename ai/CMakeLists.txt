cmake_minimum_required(VERSION 3.20)
project(nexus_ai CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_ai_static STATIC
    src/multi_model_router.cpp
    src/ast_context_compressor.cpp
)

add_executable(test_milestone201_multi_model
    tests/test_milestone201_multi_model.cpp
)
target_link_libraries(test_milestone201_multi_model PRIVATE nexus_ai_static)

add_executable(test_milestone202_ast_compressor
    tests/test_milestone202_ast_compressor.cpp
)
target_link_libraries(test_milestone202_ast_compressor PRIVATE nexus_ai_static)

