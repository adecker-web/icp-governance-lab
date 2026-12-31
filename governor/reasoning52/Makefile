# Phase 52 only. Run from governor/ with make -f reasoning52/Makefile verify52.
.DEFAULT_GOAL := test52
.PHONY: prepare52 test52 refit52 evaluate52 control52 verify52
prepare52:
	bash reasoning52/prepare.sh

test52:
	mkdir -p build/52
	node reasoning52/receipt.mjs
	node tests/reasoning52.mjs
	node tests/reasoning52-ui.mjs

refit52: prepare52
	python3 reasoning52/cards.py
	python3 reasoning52/capture.py
	python3 reasoning52/build.py
	node reasoning52/receipt.mjs local
	node reasoning52/receipt.mjs --full

control52: prepare52
	python3 -u reasoning52/evaluate.py prior

evaluate52: prepare52
	python3 -u reasoning52/evaluate.py
	cp reasoning52/prior.json build/52/prior.json
	node reasoning52/score.mjs
	node reasoning52/challenge.mjs
	node reasoning52/stress.mjs
	python3 reasoning52/audit.py

verify52: evaluate52 test52
	$(MAKE) dashboard
	node tests/reasoning52-ui.mjs --bundle
	node tests/gen51-ui.mjs --bundle
	$(MAKE) ui
