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

.PHONY: language refit specialist test5 bundles5 verify5
language: | build
	python3 specialist/pack.py
	python3 specialist/cases.py
	python3 specialist/restore.py
	python3 specialist/build.py
	cp build/language.wasm deploy/language/

refit: | build
	sh specialist/train.sh
	cp build/p5/adapter.hpp build/p5/refit.hpp
	python3 specialist/restore.py
	cmp build/p5/refit.hpp build/p5/adapter.hpp

specialist: | build
	python3 specialist/collector.py
	sed 's/ *$$//' build/specialist.did | cmp specialist/collector.did -
	cp build/specialist.wasm deploy/specialist/

test5: language specialist
	moc --package core "$(CORE)" -r tests/Checks.test.mo
	node tests/language.mjs
	node tests/pairs.mjs
	node tests/compare-ui.mjs

bundles5: language specialist
	set -e; for app in language specialist; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify5: bundles bundles5
	node tests/deployed.mjs --phase5
	node tests/compare-ui.mjs --live
	node specialist/publish.mjs --check

.PHONY: test6
test6:
	node tests/impact.mjs
	node tests/impact-ui.mjs
