#!/usr/bin/env bash
# Run from an isolated, disposable dfinity/ic checkout on Linux x86-64.
set -euo pipefail
export VERSION=2407385056dbcd1d5eb15b84a9c0cd5f511ff997
test "$(git rev-parse HEAD)" = "$VERSION"
test -z "$(git status --porcelain)"
test "$(cat .bazelversion)" = '7.6.1'
test ! -e user.bazelrc
bin=$(mktemp -d)
trap 'rm -f "$bin/bazel"; rmdir "$bin"' EXIT
curl --proto '=https' -fsSL --retry 3 https://releases.bazel.build/7.6.1/release/bazel-7.6.1-linux-x86_64 -o "$bin/bazel"
echo "ac6249d1192aea9feaf49dfee2ab50c38cee2454b00cf29bbec985a11795c025  $bin/bazel" | sha256sum --check
chmod 700 "$bin/bazel"
# Same flags as ci/container/build-ic.sh -c, restricted to the Root member
# of //publish/canisters:bundle. No shared action cache or prebuilt Root.
export PATH="$bin:$PATH"
bazel --nosystem_rc --nohome_rc build --config=local --config=stamped \
  --jobs=4 --show_timestamps --color=no --curses=no --progress_report_interval=30 \
  //rs/sns/root:sns-root-canister
test -z "$(git status --porcelain)"
sha256sum bazel-bin/rs/sns/root/sns-root-canister.wasm.gz
