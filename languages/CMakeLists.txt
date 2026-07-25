cmake_minimum_required(VERSION 3.20)
project(NexusLanguageServices VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/dev/include)

file(GLOB_RECURSE LANG_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_DEV_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/dev/src/*.cpp")

add_library(nexus_languages_platform_static STATIC ${LANG_SRCS} ${NATIVE_DEV_SRCS})

add_executable(test_phase4_languages tests/test_phase4_languages.cpp)
target_link_libraries(test_phase4_languages PRIVATE nexus_languages_platform_static)
