cmake_minimum_required(VERSION 3.20)
project(nexus_qa_agent CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_qa_agent_static STATIC
    src/autonomous_test_generator.cpp
)

add_executable(test_milestone214_qa_agent
    tests/test_milestone214_qa_agent.cpp
)

target_link_libraries(test_milestone214_qa_agent PRIVATE nexus_qa_agent_static)
