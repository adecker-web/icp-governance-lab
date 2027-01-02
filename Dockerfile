# Build from the repository root. Limit the context with .dockerignore.
FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS node
FROM ubuntu:24.04@sha256:541f4bc68ba6724c7bbf055e3f8e9fd1be134f690a5521a22e7904249ed82f09 AS compiler
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates make g++-14 python3 python3-pip \
    && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY benchmarks/zig.txt /tmp/zig.txt
RUN python3 -m pip install --only-binary=:all: --require-hashes --no-deps \
      --no-cache-dir --target /opt/compiler -r /tmp/zig.txt
ENV PATH="/opt/compiler/ziglang:$PATH" CXX=g++-14 \
    PYTHONDONTWRITEBYTECODE=1 HOME=/tmp ZIG_GLOBAL_CACHE_DIR=/tmp/cache
RUN node -e "process.exit(Number(process.versions.node.split('.')[0] !== '24'))" \
    && python3 -c 'import sys; assert sys.version_info[:2] == (3,12)' \
    && test "$($CXX -dumpversion)" = 14 && test "$(zig version)" = 0.14.1

FROM compiler AS benchmark
WORKDIR /lab
COPY . .
USER 1000:1000
CMD ["make", "bench-native"]
