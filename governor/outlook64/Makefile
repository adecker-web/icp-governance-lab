# From governor/. The reproducibility jobs never deploy.
.DEFAULT_GOAL := test64
.PHONY: test64 reproduce64 verify64
export PATH := $(CURDIR)/build/motoko:$(PATH)
export CORE := $(CURDIR)/build/motoko/core/src

test64:
	mkdir -p build/64
	node outlook64/receipt.mjs
	node outlook64/replay.mjs
	node outlook64/publish.mjs --check
	node tests/outlook64.mjs
	python3 tests/outlook64.py
	python3 outlook64/burn.py

reproduce64:
	mkdir -p build/64
	bash reasoning52/prepare.sh
	python3 outlook64/prepare.py
	python3 rapid/deps.py
	python3 outlook64/build.py
	moc --package core "$(CORE)" -r tests/Outlook64.mo > build/64/test.trace
	$(MAKE) -f outlook64/Makefile test64
	node tests/outlook64.mjs --motoko

verify64: reproduce64
	$(MAKE) dashboard
	node tests/outlook64-ui.mjs --bundle
	node tests/forecast63-ui.mjs --bundle
	$(MAKE) ui
