cmake_minimum_required(VERSION 3.20)
project(NexusAIRuntime VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE AI_SRCS "src/*.cpp")

add_library(nexus_ai_runtime_static STATIC ${AI_SRCS})

add_executable(test_milestone151_ai_runtime tests/test_milestone151_ai_runtime.cpp)
target_link_libraries(test_milestone151_ai_runtime PRIVATE nexus_ai_runtime_static)

add_executable(test_milestone152_rag_memory tests/test_milestone152_rag_memory.cpp)
target_link_libraries(test_milestone152_rag_memory PRIVATE nexus_ai_runtime_static)

add_executable(test_milestone153_code_assistant tests/test_milestone153_code_assistant.cpp)
target_link_libraries(test_milestone153_code_assistant PRIVATE nexus_ai_runtime_static)

add_executable(test_milestone154_agents tests/test_milestone154_agents.cpp)
target_link_libraries(test_milestone154_agents PRIVATE nexus_ai_runtime_static)

add_executable(test_milestone155_voice tests/test_milestone155_voice.cpp)
target_link_libraries(test_milestone155_voice PRIVATE nexus_ai_runtime_static)
