# Run from governor/. No deployment or privileged credentials.
.DEFAULT_GOAL := test63
.PHONY: test63 reproduce63 verify63
export PATH := $(CURDIR)/build/motoko:$(PATH)
export CORE := $(CURDIR)/build/motoko/core/src

test63:
	mkdir -p build/63
	node gen51/fixtures.mjs
	node forecast63/receipt.mjs
	node forecast63/replay.mjs
	node forecast63/adjusted.mjs
	node forecast63/worlds.mjs
	node tests/forecast63.mjs

reproduce63:
	mkdir -p build/63
	bash reasoning52/prepare.sh
	python3 forecast63/prepare.py
	python3 rapid/deps.py
	python3 forecast63/build.py
	moc --package core "$(CORE)" -r tests/Forecast63.mo > build/63/test.trace
	$(MAKE) -f forecast63/Makefile test63
	node tests/forecast63.mjs --motoko

verify63: reproduce63
	$(MAKE) dashboard
	node tests/forecast63-ui.mjs --bundle
	node tests/predict62-ui.mjs --bundle
	$(MAKE) ui
