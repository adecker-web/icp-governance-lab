# Run from governor/. No credentials or deployment steps.
.DEFAULT_GOAL := test61
.PHONY: test61 refit61 evaluate61 verify61
test61:
	mkdir -p build/61
	node repair60/receipt.mjs
	node compose61/receipt.mjs
	node repair60/verify.mjs
	node compose61/score.mjs
	node tests/compose61.mjs

refit61:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node intent56/receipt.mjs
	node scope57/receipt.mjs
	node concept58/receipt.mjs
	node critic59/receipt.mjs
	node repair60/receipt.mjs
	python3 repair60/encode.py train
	python3 repair60/encode.py fresh
	python3 compose61/phrases.py
	python3 compose61/encode.py train
	python3 compose61/build.py
	node compose61/receipt.mjs local
	node compose61/receipt.mjs --full

evaluate61: refit61
	python3 compose61/encode.py fresh
	python3 compose61/predict.py
	$(MAKE) -f compose61/Makefile test61

verify61: evaluate61
	$(MAKE) dashboard
	node tests/compose61-ui.mjs --bundle
	node tests/repair60-ui.mjs --bundle
	$(MAKE) ui
