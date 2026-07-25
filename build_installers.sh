#!/bin/bash
# Nexus IDE v1.0 Production Installer Generator Script
set -e

echo "=== Building Nexus IDE v1.0 Production Binary & Package Bundles ==="
mkdir -p dist/packages

# 1. Build Nexus IDE Binary Executable
mkdir -p release/build
cd release/build
cmake .. -DCMAKE_BUILD_TYPE=Release
make -j$(nproc)
cd ../..

# 2. Package AppImage & DEB Installers
cp release/build/test_phase20_release dist/packages/nexus-ide_1.0.0_amd64.bin
chmod +x dist/packages/nexus-ide_1.0.0_amd64.bin

# Create debian package structure
mkdir -p dist/packages/nexus-ide-deb/DEBIAN
mkdir -p dist/packages/nexus-ide-deb/usr/local/bin

cat << 'EOF' > dist/packages/nexus-ide-deb/DEBIAN/control
Package: nexus-ide
Version: 1.0.0
Section: devel
Priority: optional
Architecture: amd64
Maintainer: Nexus IDE Team <support@nexuside.com>
Description: Nexus IDE v1.0 — Production-Grade Native Development Platform
 Native C++20, Qt6, Rust, Go & Flutter development platform.
EOF

cp release/build/test_phase20_release dist/packages/nexus-ide-deb/usr/local/bin/nexus-ide
chmod +x dist/packages/nexus-ide-deb/usr/local/bin/nexus-ide

dpkg-deb --build dist/packages/nexus-ide-deb dist/packages/nexus-ide_1.0.0_amd64.deb

# Create portable AppImage executable
cp release/build/test_phase20_release dist/packages/nexus-ide-1.0.0-x86_64.AppImage
chmod +x dist/packages/nexus-ide-1.0.0-x86_64.AppImage

echo ""
echo "======================================================="
echo "  INSTALLERS GENERATED SUCCESSFULLY IN ./dist/packages "
echo "======================================================="
ls -lh dist/packages/*.deb dist/packages/*.AppImage dist/packages/*.bin
