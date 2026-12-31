# From governor/. Reproduction never deploys or writes reports.
.DEFAULT_GOAL := test66
.PHONY: test66 reproduce66 verify66
export PATH := $(CURDIR)/build/motoko:$(PATH)
export CORE := $(CURDIR)/build/motoko/core/src

test66:
	mkdir -p build/66
	node preflight66/receipt.mjs
	node preflight66/replay.mjs
	node preflight66/history.mjs
	node preflight66/packages.mjs
	node preflight66/publish.mjs --check
	node tests/preflight66.mjs
	node tests/preflight66-ui.mjs

reproduce66:
	mkdir -p build/66 build/45
	bash reasoning52/prepare.sh
	python3 preflight66/prepare.py
	python3 rapid/deps.py
	python3 preflight66/build.py
	moc --package core "$(CORE)" -r tests/Preflight66.mo > build/66/trace
	node preflight66/replay.mjs --motoko

verify66: reproduce66
	$(MAKE) -f preflight66/Makefile test66
	$(MAKE) dashboard
	node tests/preflight66-ui.mjs --bundle
	node tests/impact65-ui.mjs --bundle
	node tests/outlook64-ui.mjs --bundle
	node tests/forecast63-ui.mjs --bundle
	$(MAKE) ui
