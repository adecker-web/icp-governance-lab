# Run from governor/. No deployment or credentials.
.DEFAULT_GOAL := test62
.PHONY: test62 refit62 evaluate62 verify62
test62:
	mkdir -p build/62
	node compose61/receipt.mjs
	node predict62/receipt.mjs
	node repair60/verify.mjs
	node predict62/score.mjs
	node tests/predict62.mjs
	node predict62/stress.mjs
	node predict62/backward-test.mjs

refit62:
	$(MAKE) -f compose61/Makefile refit61
	python3 compose61/encode.py fresh
	python3 predict62/banks.py
	python3 predict62/encode.py train
	python3 predict62/build.py
	node predict62/receipt.mjs local
	node predict62/receipt.mjs --full

evaluate62: refit62
	python3 predict62/encode.py fresh
	python3 predict62/predict.py
	python3 predict62/stress.py
	$(MAKE) -f predict62/Makefile test62

verify62: evaluate62
	$(MAKE) dashboard
	node tests/predict62-ui.mjs --bundle
	node tests/compose61-ui.mjs --bundle
	$(MAKE) ui
