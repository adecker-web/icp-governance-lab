# Invoke from governor/. Reproductions use anonymous queries only.
.DEFAULT_GOAL := test55
.PHONY: test55 refit55 evaluate55 verify55

test55:
	mkdir -p build/55
	node active55/receipt.mjs
	node active55/prepare.mjs
	node active55/score.mjs
	node active55/diagnose.mjs
	node tests/active55.mjs

refit55:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node semantics54/receipt.mjs
	python3 active55/extract.py pool
	node active55/prepare.mjs
	python3 active55/build.py
	node active55/receipt.mjs local
	node active55/receipt.mjs --full

evaluate55:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node semantics54/receipt.mjs
	python3 active55/extract.py held
	$(MAKE) -f active55/Makefile test55
	python3 active55/audit.py

verify55: evaluate55
	$(MAKE) dashboard
	node tests/active55-ui.mjs --bundle
	node tests/semantics54-ui.mjs --bundle
	$(MAKE) ui
