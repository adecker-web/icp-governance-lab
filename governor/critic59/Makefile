# Run from governor/. Verification uses no deployment credentials.
.DEFAULT_GOAL := test59
.PHONY: test59 refit59 evaluate59 verify59
test59:
	mkdir -p build/59
	node concept58/receipt.mjs
	node critic59/receipt.mjs
	node critic59/verify.mjs
	node critic59/score.mjs
	node critic59/score.mjs --stress
	node critic59/beyond.mjs
	node tests/critic59.mjs

refit59:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node intent56/receipt.mjs
	node scope57/receipt.mjs
	node concept58/receipt.mjs
	python3 critic59/encode.py train
	python3 critic59/build.py
	node critic59/receipt.mjs local
	node critic59/receipt.mjs --full
	node critic59/verify.mjs

evaluate59: refit59
	python3 critic59/encode.py held
	python3 critic59/predict.py
	python3 critic59/examples.py
	python3 critic59/encode.py stress
	python3 critic59/predict.py --stress
	$(MAKE) -f critic59/Makefile test59

verify59: evaluate59
	$(MAKE) dashboard
	node tests/critic59-ui.mjs --bundle
	node tests/concept58-ui.mjs --bundle
	$(MAKE) ui
