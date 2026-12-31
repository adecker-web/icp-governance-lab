# From governor/. Check the published checkpoint without deployment credentials.
.DEFAULT_GOAL := test58
.PHONY: test58 refit58 evaluate58 verify58

test58:
	mkdir -p build/58
	node concept58/receipt.mjs
	node scope57/receipt.mjs
	node concept58/score.mjs
	node tests/concept58.mjs

refit58:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node intent56/receipt.mjs
	node scope57/receipt.mjs
	python3 concept58/encode.py train
	python3 concept58/build.py
	node concept58/receipt.mjs local
	node concept58/receipt.mjs --full

evaluate58: refit58
	python3 concept58/encode.py held
	python3 concept58/predict.py
	python3 concept58/examples.py
	$(MAKE) -f concept58/Makefile test58

verify58: evaluate58
	$(MAKE) dashboard
	node tests/concept58-ui.mjs --bundle
	node tests/scope57-ui.mjs --bundle
	$(MAKE) ui
