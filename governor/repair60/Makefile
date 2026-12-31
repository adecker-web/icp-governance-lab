# Run from governor/. Verification uses no deployment credentials.
.DEFAULT_GOAL := test60
.PHONY: test60 refit60 evaluate60 verify60
test60:
	mkdir -p build/60
	node critic59/receipt.mjs
	node repair60/receipt.mjs
	node repair60/verify.mjs
	node repair60/score.mjs
	node tests/repair60.mjs

refit60:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node intent56/receipt.mjs
	node scope57/receipt.mjs
	node concept58/receipt.mjs
	node critic59/receipt.mjs
	python3 repair60/encode.py train
	python3 repair60/build.py
	node repair60/receipt.mjs local
	node repair60/receipt.mjs --full

evaluate60: refit60
	python3 repair60/encode.py fresh
	python3 repair60/predict.py
	$(MAKE) -f repair60/Makefile test60

verify60: evaluate60
	$(MAKE) dashboard
	node tests/repair60-ui.mjs --bundle
	node tests/critic59-ui.mjs --bundle
	$(MAKE) ui
