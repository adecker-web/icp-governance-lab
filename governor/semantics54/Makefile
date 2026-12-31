# Invoke from governor/. No authorized identity or deployment required.
.DEFAULT_GOAL := test54
.PHONY: test54 refit54 evaluate54 verify54

test54:
	mkdir -p build/54
	node semantics54/receipt.mjs
	node semantics54/score.mjs
	node semantics54/search.mjs
	node tests/semantics54.mjs

refit54:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	python3 semantics54/features.py
	python3 semantics54/build.py
	node semantics54/receipt.mjs local
	node semantics54/receipt.mjs --full

evaluate54:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	python3 semantics54/predict.py
	cmp build/54/readings.json semantics54/readings.json
	$(MAKE) -f semantics54/Makefile test54
	python3 semantics54/audit.py

verify54: evaluate54
	$(MAKE) dashboard
	node tests/semantics54-ui.mjs --bundle
	node tests/discovery53-ui.mjs --bundle
	$(MAKE) ui
