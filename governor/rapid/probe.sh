set -eu
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --public-metadata candid:service --release --idl -o build/7/probe.wasm rapid/Probe.mo
cp build/7/probe.wasm deploy/rapid/rapid.wasm
(cd deploy/rapid && icp project bundle --output ../../build/rapid.tar.gz)
