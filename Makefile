CXX ?= g++
CXXFLAGS ?= -std=c++20 -O3 -ffp-contract=off -Wall -Wextra
.PHONY: test build-data demo wide trainer wasm-test clean

build-data:
	python3 tools/pack.py

test: build-data
	$(CXX) $(CXXFLAGS) tests/native.cpp -o build/native
	$(CXX) $(CXXFLAGS) tests/policy.cpp -o build/policy
	$(CXX) $(CXXFLAGS) tests/replay.cpp -o build/replay
	./build/native
	./build/policy
	./build/replay 64 > build/replay.txt
	python3 tools/evaluate.py
	python3 tools/scaling.py
	python3 tests/verify.py

demo:
	GOVERNANCE_DEMO=1 WIDTH_LIMIT=256 python3 tools/build.py

trainer:
	GOVERNANCE_DEMO=0 WIDTH_LIMIT=5632 python3 tools/build.py

wide:
	GOVERNANCE_DEMO=0 WIDTH_LIMIT=8256 python3 tools/build.py

wasm-test: demo
	node tests/wasm.cjs

clean:
	rm -f build/native build/policy build/replay build/trainer.wasm build/dataset.hpp build/replay.txt

.PHONY: bench bench-native
bench:
	python3 benchmarks/v1/bench.py
	node benchmarks/v2/replay.mjs
	node benchmarks/v3/replay.mjs
	node benchmarks/v4/replay.mjs
	node benchmarks/v5/replay.mjs
	node benchmarks/v6/replay.mjs
	python3 -I -B benchmarks/v6/post.py
	python3 -I -B benchmarks/v6/build.py
	node benchmarks/v7/replay.mjs
	node benchmarks/v8/replay.mjs
	node benchmarks/v9/replay.mjs
	cd governor && python3 impact128/audit.py
	node benchmarks/v10/replay.mjs
	cd governor && python3 reader129/audit.py && node tests/reader129-challenge.mjs

bench-native:
	python3 benchmarks/v1/bench.py --native
	node benchmarks/v2/replay.mjs
	node benchmarks/v3/replay.mjs
	node benchmarks/v4/replay.mjs
	node benchmarks/v5/replay.mjs
	node benchmarks/v6/replay.mjs
	python3 -I -B benchmarks/v6/post.py
	python3 -I -B benchmarks/v6/build.py
	node benchmarks/v7/replay.mjs
	node benchmarks/v8/replay.mjs
	node benchmarks/v9/replay.mjs
	cd governor && python3 impact128/audit.py
	node benchmarks/v10/replay.mjs
	cd governor && python3 reader129/audit.py && node tests/reader129-challenge.mjs
