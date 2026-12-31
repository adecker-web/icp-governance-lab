# Invoke from governor/. All canister reads are anonymous.
.DEFAULT_GOAL := test56
.PHONY: test56 refit56 evaluate56 verify56

test56:
	mkdir -p build/56
	node intent56/receipt.mjs
	node active55/receipt.mjs
	node intent56/score.mjs
	node tests/intent56.mjs

refit56:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node semantics54/receipt.mjs
	node active55/receipt.mjs
	python3 intent56/extract.py train
	python3 intent56/build.py
	node intent56/receipt.mjs local
	node intent56/receipt.mjs --full

evaluate56: refit56
	python3 intent56/extract.py held
	python3 intent56/predict.py
	$(MAKE) -f intent56/Makefile test56

verify56: evaluate56
	$(MAKE) dashboard
	node tests/intent56-ui.mjs --bundle
	node tests/active55-ui.mjs --bundle
	$(MAKE) ui
