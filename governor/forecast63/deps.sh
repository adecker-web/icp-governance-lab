#!/usr/bin/env bash
set -euo pipefail
base=https://github.com/caffeinelabs/motoko/releases/download/2.3.1
mkdir -p build/motoko/core
curl -fsSL --retry 3 "$base/motoko-Linux-x86_64-2.3.1.tar.gz" -o build/compiler.tgz
curl -fsSL --retry 3 "$base/motoko-core.tar.gz" -o build/core.tgz
echo '0682f4e06f01cfec0b2319fee87557164e00cbb9d0377633f5620da2410105df  build/compiler.tgz' | sha256sum -c -
echo 'e130d86e7295e2822ca51ea6d143d12fbbdcbccc24010ec04972ee6d62e9fccf  build/core.tgz' | sha256sum -c -
tar -C build/motoko -xzf build/compiler.tgz
tar -C build/motoko/core -xzf build/core.tgz
