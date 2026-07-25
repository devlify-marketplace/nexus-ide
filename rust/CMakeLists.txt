cmake_minimum_required(VERSION 3.20)
project(NexusRustInfraTest VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(test_rust_infra_abi tests/test_rust_infra_abi.cpp)
