# Invoke from governor/. No signing credentials or deployment commands.
.DEFAULT_GOAL := test53
.PHONY: test53 refit53 evaluate53 verify53

test53:
	mkdir -p build/53
	node discovery53/receipt.mjs
	node discovery53/score.mjs
	node discovery53/extension.mjs
	node tests/discovery53.mjs

refit53:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	python3 discovery53/lab.py prepare
	python3 discovery53/build.py
	node discovery53/receipt.mjs local
	node discovery53/receipt.mjs --full

evaluate53:
	bash reasoning52/prepare.sh
	node reasoning52/receipt.mjs
	python3 discovery53/lab.py test
	cmp build/53/routes.json discovery53/routes.json
	$(MAKE) -f discovery53/Makefile test53
	python3 discovery53/audit.py

verify53: evaluate53
	$(MAKE) dashboard
	node tests/discovery53-ui.mjs --bundle
	node tests/reasoning52-ui.mjs --bundle
	$(MAKE) ui
