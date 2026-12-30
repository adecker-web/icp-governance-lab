# Run in governor/. For an independent deployment, build in dependency order.
.PHONY: deployed all router observer dashboard test models policy ui network bundles

all: router observer dashboard

build:
	mkdir -p build

build/features.hpp: model/features.csv model/pack.py | build
	python3 model/pack.py

build/check: model/router.cpp ../src/model.hpp build/features.hpp
	$(CXX) -std=c++20 -Wall -Wextra -O3 -ffp-contract=off model/router.cpp -o $@

build/router.wasm: model/router.cpp model/router.did model/build.py ../src/model.hpp build/features.hpp
	python3 model/build.py

router: build/router.wasm
	cp $< deploy/router/

observer: | build
	python3 build-observer.py
	cp build/observer.wasm deploy/observer/

dashboard:
	node build-ui.mjs

test: models policy ui

models: build/check build/router.wasm
	./build/check
	node tests/router.mjs

policy:
	moc --package core "$(CORE)" -r tests/Policy.test.mo
	moc --package core "$(CORE)" -r tests/Trial.test.mo
	node tests/trial.mjs
	node tests/publication.mjs

ui:
	node tests/ui.mjs
	node tests/trial-ui.mjs

network:
	node tests/network.mjs
	node tests/audit.mjs

bundles: all
	set -e; for app in router observer dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

deployed: bundles
	node tests/deployed.mjs
