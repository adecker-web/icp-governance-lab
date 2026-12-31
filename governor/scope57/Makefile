# Run from governor/. Existing canisters are read through anonymous queries.
.DEFAULT_GOAL := test57
.PHONY: test57 refit57 evaluate57 verify57

test57:
	mkdir -p build/57
	node scope57/receipt.mjs
	node intent56/receipt.mjs
	node scope57/score.mjs
	node tests/scope57.mjs
	node scope57/verify.mjs

refit57:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	node discovery53/receipt.mjs
	node intent56/receipt.mjs
	python3 scope57/encode.py train
	python3 scope57/build.py
	node scope57/receipt.mjs local
	node scope57/receipt.mjs --full
	python3 -c "import sys;sys.path.insert(0,'learn45');from verify import check_file;from pathlib import Path;print(check_file(Path('scope57/Evidence.lean'),'Evidence57'))"

evaluate57: refit57
	python3 scope57/encode.py held
	python3 scope57/predict.py
	node scope57/verify.mjs --refit
	$(MAKE) -f scope57/Makefile test57

verify57: evaluate57
	$(MAKE) dashboard
	node tests/scope57-ui.mjs --bundle
	node tests/intent56-ui.mjs --bundle
	$(MAKE) ui
