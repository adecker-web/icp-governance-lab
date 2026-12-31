# Run in governor/. No deployment and no observation writes in verification.
.DEFAULT_GOAL := test67
.PHONY: test67 reproduce67 verify67
export PATH := $(CURDIR)/build/motoko:$(PATH)
export CORE := $(CURDIR)/build/motoko/core/src

test67:
	mkdir -p build/67
	node rehearse67/receipt.mjs
	node rehearse67/prepare.mjs
	node rehearse67/queue.mjs --check
	node rehearse67/publish.mjs --check
	node tests/rehearse67-model.mjs
	node tests/rehearse67.mjs
	node tests/rehearse67-ui.mjs

reproduce67:
	mkdir -p build/67 build/45
	python3 rapid/deps.py
	python3 rehearse67/fixture.py
	node rehearse67/prepare.mjs
	python3 rehearse67/build.py
	moc --package core "$(CORE)" -r tests/Rehearse67.mo > build/67/trace
	node tests/rehearse67-model.mjs --motoko

verify67: reproduce67
	$(MAKE) -f rehearse67/Makefile test67
	$(MAKE) dashboard
	node tests/rehearse67-ui.mjs --bundle
	node tests/preflight66-ui.mjs --bundle
	node tests/impact65-ui.mjs --bundle
	node tests/outlook64-ui.mjs --bundle
	node tests/forecast63-ui.mjs --bundle
	$(MAKE) ui
