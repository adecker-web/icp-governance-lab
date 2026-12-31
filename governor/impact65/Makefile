# From governor/. Reproduction never deploys or writes reports.
.DEFAULT_GOAL := test65
.PHONY: test65 reproduce65 verify65
export PATH := $(CURDIR)/build/motoko:$(PATH)
export CORE := $(CURDIR)/build/motoko/core/src

test65:
	mkdir -p build/65
	node impact65/receipt.mjs
	node impact65/replay.mjs
	node impact65/publish.mjs --check
	node tests/impact65.mjs
	node tests/impact65-ui.mjs

reproduce65:
	mkdir -p build/65 build/45
	bash reasoning52/prepare.sh
	python3 impact65/prepare.py
	python3 rapid/deps.py
	python3 impact65/build.py
	moc --package core "$(CORE)" -r tests/Impact65.mo > build/65/test.trace
	node impact65/replay.mjs --motoko

verify65: reproduce65
	$(MAKE) -f impact65/Makefile test65
	$(MAKE) dashboard
	node tests/impact65-ui.mjs --bundle
	node tests/outlook64-ui.mjs --bundle
	node tests/forecast63-ui.mjs --bundle
	$(MAKE) ui
