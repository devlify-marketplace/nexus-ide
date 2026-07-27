cmake_minimum_required(VERSION 3.20)
project(NexusReleasePlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE RELEASE_SRCS "src/*.cpp")

add_library(nexus_release_platform_static STATIC ${RELEASE_SRCS})

# Milestone 191
add_executable(test_milestone191_packaging tests/test_milestone191_packaging.cpp)
target_link_libraries(test_milestone191_packaging PRIVATE nexus_release_platform_static)

# Milestone 192
add_executable(test_milestone192_distribution tests/test_milestone192_distribution.cpp)
target_link_libraries(test_milestone192_distribution PRIVATE nexus_release_platform_static)

# Milestone 195
add_executable(test_milestone195_rc1 tests/test_milestone195_rc1.cpp)
target_link_libraries(test_milestone195_rc1 PRIVATE nexus_release_platform_static)

# Milestone 199
add_executable(test_milestone199_gm tests/test_milestone199_gm.cpp)
target_link_libraries(test_milestone199_gm PRIVATE nexus_release_platform_static)

# Milestone 200
add_executable(test_milestone200_release tests/test_milestone200_release.cpp)
target_link_libraries(test_milestone200_release PRIVATE nexus_release_platform_static)

# Production Installers Release Target
add_executable(test_distributables tests/test_distributables.cpp)
target_link_libraries(test_distributables PRIVATE nexus_release_platform_static)

# Mobile Production Release Target
add_executable(test_mobile_distributables tests/test_mobile_distributables.cpp)
target_link_libraries(test_mobile_distributables PRIVATE nexus_release_platform_static)




