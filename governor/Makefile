# Run in governor/. For an independent deployment, build in dependency order.
.PHONY: deployed all router observer dashboard test models policy ui network bundles

all: router observer dashboard

build:
	mkdir -p build

build/features.hpp: model/features.csv model/pack.py | build
	python3 model/pack.py

build/check: model/router.cpp ../src/model.hpp build/features.hpp
	$(CXX) -std=c++20 -Wall -Wextra -O3 -ffp-contract=off model/router.cpp -o $@

build/router.wasm: model/router.cpp model/router.did model/build.py ../src/model.hpp build/features.hpp
	python3 model/build.py

router: build/router.wasm
	cp $< deploy/router/

observer: | build
	python3 build-observer.py
	cp build/observer.wasm deploy/observer/

dashboard:
	node build-ui.mjs

test: models policy ui

models: build/check build/router.wasm
	./build/check
	node tests/router.mjs

policy:
	moc --package core "$(CORE)" -r tests/Policy.test.mo
	moc --package core "$(CORE)" -r tests/Trial.test.mo
	node tests/trial.mjs
	node tests/publication.mjs

ui:
	node tests/ui.mjs
	node tests/trial-ui.mjs

network:
	node tests/network.mjs
	node tests/audit.mjs

bundles: all
	set -e; for app in router observer dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

deployed: bundles
	node tests/deployed.mjs

.PHONY: language refit specialist test5 bundles5 verify5
language: | build
	python3 specialist/pack.py
	python3 specialist/cases.py
	python3 specialist/restore.py
	python3 specialist/build.py
	cp build/language.wasm deploy/language/

refit: | build
	sh specialist/train.sh
	cp build/p5/adapter.hpp build/p5/refit.hpp
	python3 specialist/restore.py
	cmp build/p5/refit.hpp build/p5/adapter.hpp

specialist: | build
	python3 specialist/collector.py
	sed 's/ *$$//' build/specialist.did | cmp specialist/collector.did -
	cp build/specialist.wasm deploy/specialist/

test5: language specialist
	moc --package core "$(CORE)" -r tests/Checks.test.mo
	node tests/language.mjs
	node tests/pairs.mjs
	node tests/compare-ui.mjs

bundles5: language specialist
	set -e; for app in language specialist; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify5: bundles bundles5
	node tests/deployed.mjs --phase5
	node tests/compare-ui.mjs --live
	node specialist/publish.mjs --check

.PHONY: test6
test6:
	node tests/impact.mjs
	node tests/impact-ui.mjs

.PHONY: deps7 analyst refit7 rapid test7 bundles7 verify7
deps7: | build
	python3 rapid/deps.py

analyst: | build
	python3 specialist/pack.py
	python3 specialist/cases.py
	python3 rapid/analyst.py

refit7: analyst
	python3 rapid/analyst.py --fit

rapid: deps7
	python3 rapid/build.py
	sed 's/ *$$//' build/rapid.did | cmp rapid/rapid.did -

test7: analyst rapid
	moc --package core "$(CORE)" -r tests/Rapid.test.mo
	node tests/analyst.mjs
	node tests/rapid.mjs
	node tests/rapid-ui.mjs
	node rapid/publish.mjs --offline
	node rapid/replay.mjs

bundles7: analyst rapid dashboard
	set -e; for app in analyst rapid dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify7: bundles bundles5 bundles7
	node tests/deployed.mjs --phase5 --phase7
	node tests/rapid.mjs --live
	node tests/rapid-ui.mjs --live
	node rapid/publish.mjs --check

.PHONY: reviewer refit8 hybrid test8 bundles8 verify8
reviewer: | build
	python3 specialist/pack.py
	python3 specialist/cases.py
	OPENBLAS_NUM_THREADS=1 python3 hybrid/train.py

refit8: reviewer
	OPENBLAS_NUM_THREADS=1 python3 hybrid/train.py --fit

hybrid: deps7
	python3 hybrid/build.py
	sed 's/ *$$//' build/hybrid.did | cmp hybrid/hybrid.did -

test8: reviewer hybrid
	moc --package core "$(CORE)" -r tests/Hybrid.test.mo
	node tests/reviewer.mjs
	node tests/hybrid.mjs
	node tests/hybrid-ui.mjs
	node hybrid/publish.mjs --offline
	node hybrid/replay.mjs

bundles8: reviewer hybrid dashboard
	set -e; for app in hybrid reviewer dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify8: bundles bundles5 bundles7 bundles8
	node tests/deployed.mjs --phase5 --phase7 --phase8
	node tests/hybrid-ui.mjs --live
	node hybrid/publish.mjs --check

.PHONY: critic refit9 predict test9 bundles9 verify9
critic: | build
	python3 specialist/pack.py
	python3 specialist/cases.py
	OPENBLAS_NUM_THREADS=1 python3 predict/critic.py

refit9: critic
	OPENBLAS_NUM_THREADS=1 python3 predict/critic.py --fit

predict: deps7 critic
	OPENBLAS_NUM_THREADS=1 python3 predict/build.py
	sed 's/ *$$//' build/predict.did | cmp predict/predict.did -

test9: predict
	moc --package core "$(CORE)" -r tests/Predict.test.mo
	node tests/critic.mjs
	node tests/predict.mjs
	node tests/predict-ui.mjs
	node predict/publish.mjs --offline

bundles9: predict dashboard
	set -e; for app in predict critic dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify9: bundles bundles5 bundles7 bundles8 bundles9
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9
	node tests/predict-ui.mjs --live
	node predict/publish.mjs --check

.PHONY: reader refit10 replay10 evidence test10 bundles10 verify10
reader: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 evidence/train.py

refit10: reader
	OPENBLAS_NUM_THREADS=1 python3 evidence/train.py --fit

replay10: reader
	OPENBLAS_NUM_THREADS=1 python3 evidence/train.py --native --replay
	python3 evidence/history.py

evidence: deps7 reader
	python3 evidence/sample.py
	python3 evidence/build.py
	sed 's/ *$$//' build/evidence.did | cmp evidence/evidence.did -

test10: evidence
	moc --package core "$(CORE)" -r tests/Evidence.test.mo
	node tests/reader.mjs
	node tests/evidence.mjs
	node tests/evidence-ui.mjs
	node evidence/publish.mjs --offline

bundles10: evidence dashboard
	set -e; for app in reader evidence dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify10: bundles bundles5 bundles7 bundles8 bundles9 bundles10
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10
	node tests/evidence-ui.mjs --live
	node evidence/publish.mjs --check

.PHONY: scout refit11 replay11 rollback test11 bundles11 verify11
scout: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 rollback/train.py

refit11: scout
	OPENBLAS_NUM_THREADS=1 python3 rollback/train.py --fit

replay11: scout
	OPENBLAS_NUM_THREADS=1 python3 rollback/train.py --native --replay
	python3 rollback/outputs.py

rollback: deps7 scout
	python3 rollback/outputs.py
	python3 rollback/build.py
	sed 's/ *$$//' build/rollback.did | cmp rollback/rollback.did -

test11: rollback
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Rollback.test.mo
	node tests/scout.mjs
	node tests/rollback.mjs
	node tests/rollback-ui.mjs
	node rollback/publish.mjs --offline

bundles11: rollback dashboard
	set -e; for app in scout rollback dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify11: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11
	node tests/rollback-ui.mjs --live
	node rollback/publish.mjs --check

.PHONY: planner refit12 replay12 regression test12 bundles12 verify12
planner: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 regression/train.py

refit12: planner
	OPENBLAS_NUM_THREADS=1 python3 regression/train.py --fit

replay12: planner
	OPENBLAS_NUM_THREADS=1 python3 regression/train.py --native --replay
	python3 regression/outputs.py

regression: deps7 planner
	python3 regression/outputs.py
	python3 regression/build.py
	sed 's/ *$$//' build/regression.did | cmp regression/regression.did -

build/12/runner: regression/runner.cpp regression/fixtures.hpp
	mkdir -p build/12
	$(CXX) -std=c++20 -O2 -Wall -Wextra regression/runner.cpp -o $@

test12: regression build/12/runner
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Regression.test.mo
	node tests/planner.mjs
	node regression/replay.mjs
	node tests/regression.mjs
	node tests/regression-ui.mjs
	node regression/publish.mjs --offline

bundles12: regression dashboard
	set -e; for app in planner regression dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify12: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 build/12/runner
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12
	node tests/regression-ui.mjs --live
	node regression/replay.mjs --live
	node regression/publish.mjs --check

.PHONY: designer refit13 replay13 differential test13 bundles13 verify13
designer: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 differential/train.py

refit13: designer
	OPENBLAS_NUM_THREADS=1 python3 differential/train.py --fit

replay13: designer
	OPENBLAS_NUM_THREADS=1 python3 differential/train.py --native --replay
	python3 differential/outputs.py

differential: deps7 designer
	python3 differential/outputs.py
	python3 differential/build.py
	sed 's/ *$$//' build/differential.did | cmp differential/differential.did -

build/13/workloads.wasm: differential/workloads.cpp differential/fixture.py
	python3 differential/fixture.py

test13: differential build/13/workloads.wasm
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Differential.test.mo
	node tests/designer.mjs
	node tests/differential.mjs
	node tests/differential-ui.mjs
	node differential/publish.mjs --offline

bundles13: differential dashboard
	set -e; for app in designer differential dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify13: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 build/13/workloads.wasm
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13
	node tests/differential-ui.mjs --live
	node differential/queue.mjs
	node differential/publish.mjs --check

.PHONY: composer refit14 replay14 adaptive test14 bundles14 verify14
composer: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 adaptive/train.py

refit14: composer
	OPENBLAS_NUM_THREADS=1 python3 adaptive/train.py --fit

replay14: composer
	OPENBLAS_NUM_THREADS=1 python3 adaptive/train.py --native --replay
	python3 adaptive/outputs.py

adaptive: deps7 composer
	python3 adaptive/outputs.py
	python3 adaptive/build.py
	sed 's/ *$$//' build/adaptive.did | cmp adaptive/adaptive.did -

build/14/workloads.wasm: adaptive/workloads.cpp differential/workloads.cpp adaptive/fixture.py
	python3 adaptive/fixture.py

test14: adaptive build/14/workloads.wasm
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Adaptive.test.mo
	node tests/composer.mjs
	node tests/adaptive.mjs
	node tests/adaptive-ui.mjs
	node adaptive/publish.mjs --offline

bundles14: adaptive dashboard
	set -e; for app in composer adaptive dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify14: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 build/14/workloads.wasm
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14
	node tests/adaptive-ui.mjs --live
	node adaptive/queue.mjs
	node adaptive/publish.mjs --check

.PHONY: reasoner refit15 replay15 stateful test15 bundles15 verify15
reasoner: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 stateful/train.py --fit

refit15: reasoner

replay15: reasoner composer
	OPENBLAS_NUM_THREADS=1 python3 stateful/train.py --native --replay
	python3 stateful/outputs.py
	node stateful/baseline.mjs

stateful: deps7 reasoner
	python3 stateful/outputs.py
	python3 stateful/build.py
	sed 's/ *$$//' build/stateful.did | cmp stateful/stateful.did -

test15: stateful build/14/workloads.wasm
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Stateful.test.mo
	node tests/reasoner.mjs
	node tests/stateful.mjs
	node tests/stateful-ui.mjs
	node stateful/publish.mjs --offline

bundles15: stateful dashboard
	set -e; for app in reasoner stateful dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify15: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 build/14/workloads.wasm
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15
	node tests/stateful-ui.mjs --live
	node stateful/queue.mjs
	node stateful/publish.mjs --check

.PHONY: governors council test16 bundles16 verify16
governors: | build
	node council/fit.mjs --test
	sed 's/ *$$//' build/lexical.did | cmp council/governor.did -

council: deps7 governors
	python3 council/build.py
	sed 's/ *$$//' build/council.did | cmp council/council.did -

test16: council build/14/workloads.wasm
	python3 council/briefs.py
	moc --package core "$(CORE)" --package sha2 build/7/sha2.tar.gz-dir/src -r tests/Council.test.mo
	node tests/council.mjs
	node tests/council-ui.mjs
	node council/publish.mjs --offline

bundles16: council dashboard
	set -e; for app in lexical trigram council dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify16: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 build/14/workloads.wasm
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16
	node tests/governors.mjs
	node tests/council-ui.mjs --live
	node council/queue.mjs
	node council/publish.mjs --check

.PHONY: learner test17 replay17 bundles17 verify17
learner: deps7
	python3 learning/times.py
	python3 learning/build.py
	sed 's/ *$$//' build/learner.did | cmp learning/learner.did -

test17: learner
	moc --package core "$(CORE)" -r tests/Learner.test.mo
	node tests/learning.mjs
	node tests/learning-ui.mjs
	node learning/publish.mjs --offline

replay17: learner
	node tests/learner-local.mjs

bundles17: learner dashboard
	set -e; for app in learner dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify17: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 bundles17
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16 --phase17
	node tests/learner-live.mjs
	node tests/learning-ui.mjs --live
	node learning/publish.mjs --check

.PHONY: simulator test18 replay18 bundles18 verify18
simulator: deps7
	python3 learning/times.py
	python3 simulation/build.py
	sed 's/ *$$//' build/simulator.did | cmp simulation/simulator.did -

test18: simulator
	moc --package core "$(CORE)" -r tests/Simulator.test.mo
	node tests/simulation.mjs
	node tests/simulation-ui.mjs
	node simulation/publish.mjs --offline

replay18: simulator
	node tests/simulator-local.mjs

bundles18: simulator dashboard
	set -e; for app in simulator dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify18: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 bundles17 bundles18
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16 --phase17 --phase18
	node tests/simulator-live.mjs
	node tests/simulation-ui.mjs --live
	node simulation/publish.mjs --check

.PHONY: veto test19 replay19 bundles19 verify19
veto: deps7
	python3 learning/times.py
	python3 veto/build.py
	sed 's/ *$$//' build/veto.did | cmp veto/veto.did -

test19: veto
	moc --package core "$(CORE)" -r tests/Veto.test.mo
	node tests/veto.mjs
	node tests/veto-ui.mjs
	node veto/publish.mjs --offline

replay19: veto
	node tests/veto-local.mjs

bundles19: veto dashboard
	set -e; for app in veto dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify19: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 bundles17 bundles18 bundles19
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16 --phase17 --phase18 --phase19
	node tests/veto-live.mjs
	node tests/veto-ui.mjs --live
	node veto/publish.mjs --check

.PHONY: quorum test20 replay20 bundles20 verify20
quorum: deps7
	python3 learning/times.py
	python3 quorum/build.py
	sed 's/ *$$//' build/quorum.did | cmp quorum/quorum.did -

test20: quorum
	moc --package core "$(CORE)" -r tests/Quorum.test.mo
	node tests/quorum.mjs
	node tests/quorum-ui.mjs
	node quorum/publish.mjs --offline

replay20: quorum
	node tests/quorum-local.mjs

bundles20: quorum dashboard
	set -e; for app in quorum dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify20: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 bundles17 bundles18 bundles19 bundles20
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16 --phase17 --phase18 --phase19 --phase20
	node tests/quorum-live.mjs
	node tests/quorum-ui.mjs --live
	node quorum/publish.mjs --check

.PHONY: inference sgm refit21 test21 replay21 bundles21 verify21
inference: | build
	python3 specialist/pack.py
	python3 sgm/train.py

refit21: | build
	python3 specialist/pack.py
	OPENBLAS_NUM_THREADS=1 python3 sgm/train.py --fit --replay
	node tests/sgm-worker.mjs

sgm: deps7 inference
	python3 sgm/build.py
	sed 's/ *$$//' build/sgm.did | cmp sgm/sgm.did -

test21: sgm
	moc --package core "$(CORE)" -r tests/Sgm.test.mo
	node tests/sgm-worker.mjs --quick
	node tests/sgm.mjs
	node tests/sgm-ui.mjs
	node sgm/replicate.mjs --offline
	node sgm/publish.mjs --offline

replay21: sgm
	node tests/sgm-local.mjs

bundles21: sgm dashboard
	set -e; for app in sgm inference dashboard; do \
	  (cd deploy/$$app && icp project bundle --output ../../build/$$app.tar.gz); \
	done

verify21: bundles bundles5 bundles7 bundles8 bundles9 bundles10 bundles11 bundles12 bundles13 bundles14 bundles15 bundles16 bundles17 bundles18 bundles19 bundles20 bundles21
	node tests/deployed.mjs --phase5 --phase7 --phase8 --phase9 --phase10 --phase11 --phase12 --phase13 --phase14 --phase15 --phase16 --phase17 --phase18 --phase19 --phase20 --phase21
	node tests/sgm-live.mjs
	node tests/sgm-ui.mjs --live
	node sgm/replicate.mjs
	node sgm/publish.mjs --check

.PHONY: test22 refit22
test22:
	python3 sgm2/challenge.py
	python3 sgm2/transfer.py
	node tests/sgm2.mjs
	node tests/sgm2-ui.mjs
	node sgm2/archive.mjs --offline

refit22: | build
	python3 specialist/pack.py
	python3 sgm/train.py --native --replay
	python3 sgm2/train.py --fit --worker --replay
	node sgm2/replay.mjs --baseline
	node sgm2/replay.mjs
	node tests/sgm2-worker.mjs
	$(MAKE) test22

.PHONY: test23 refit23
test23:
	python3 sgm3/lessons.py
	python3 sgm3/build.py --tags
	python3 sgm3/pack.py
	node tests/sgm3.mjs
	node tests/sgm3-ui.mjs
	node sgm3/archive.mjs --offline

refit23: | build
	python3 specialist/pack.py
	python3 sgm2/train.py --fit --replay
	python3 sgm3/lessons.py --fit
	python3 sgm3/build.py --fit --native
	set -e; for k in known history dev blind; do node sgm3/native.mjs $$k; done
	node sgm3/baseline.mjs
	python3 sgm3/bundle.py
	node tests/sgm3-worker.mjs
	$(MAKE) test23

.PHONY: test24 economics replay24
test24:
	node tests/economics.mjs
	node tests/economics-ui.mjs
	node economics/archive.mjs --offline

economics: | build
	python3 economics/build.py

replay24: economics test24
	node tests/economics-worker.mjs

.PHONY: test25 optimizer replay25
test25:
	node tests/optimizer.mjs
	node tests/optimizer-ui.mjs
	node optimizer/archive.mjs --offline
	node optimizer/report.mjs
	cmp build/25/summary.json optimizer/summary.json

optimizer: | build
	python3 optimizer/build.py

replay25: optimizer test25
	node tests/optimizer-worker.mjs

.PHONY: demand test26 replay26
demand: | build
	python3 demand/build.py

test26:
	node tests/demand.mjs
	node tests/demand-ui.mjs
	node demand/archive.mjs --offline
	node demand/report.mjs
	cmp build/26/summary.json demand/summary.json

replay26: demand
	node tests/demand-worker.mjs
	$(MAKE) test26

.PHONY: growth test27 replay27
growth: | build
	python3 growth/build.py

test27:
	node tests/growth.mjs
	node tests/growth-ui.mjs
	node tests/growth-cohorts.mjs
	cmp build/27/cohorts.json growth/cohorts.json
	node growth/archive.mjs --offline
	node growth/report.mjs
	cmp build/27/summary.json growth/summary.json

replay27: growth
	node tests/growth-worker.mjs
	$(MAKE) test27

.PHONY: products test28 replay28
products: | build
	python3 products/build.py

test28:
	node tests/products.mjs
	node tests/products-ui.mjs
	node products/archive.mjs --offline
	node products/report.mjs
	cmp build/28/summary.json products/summary.json

replay28: products
	node tests/products-worker.mjs
	$(MAKE) test28

.PHONY: verification test29 replay29
verification: | build
	python3 verification/build.py

test29:
	node tests/verification.mjs
	node tests/verification-ui.mjs
	node verification/archive.mjs --offline
	node verification/report.mjs
	cmp build/29/summary.json verification/summary.json

replay29: verification
	node tests/verification-worker.mjs
	$(MAKE) test29

.PHONY: test30 replay30 refit30 verify30
test30:
	node tests/revenue.mjs
	node tests/review30.mjs
	node tests/revenue-ui.mjs
	node revenue/archive.mjs --offline
	node review30/archive.mjs --offline
	node revenue/report.mjs
	cmp build/30/summary.json revenue/summary.json

replay30: | build
	python3 revenue/build.py
	node tests/revenue-worker.mjs
	$(MAKE) test30

refit30: | build
	mkdir -p build/30
	python3 specialist/pack.py
	python3 sgm2/train.py
	python3 sgm3/build.py --native
	python3 review30/train.py --fit --test
	python3 review30/bundle.py
	node tests/review30-worker.mjs
	$(MAKE) replay30

verify30:
	node revenue/archive.mjs
	node review30/archive.mjs
	node tests/revenue-ui.mjs --live

.PHONY: test31 verify31 refit31
test31:
	node tests/policy31.mjs
	node tests/policy31-ui.mjs
	node policy31/archive.mjs --offline
	node policy31/report.mjs
	cmp build/31/summary.json policy31/summary.json

verify31:
	node policy31/archive.mjs
	node tests/policy31-ui.mjs --live

refit31: | build
	python3 specialist/pack.py
	python3 sgm2/train.py
	python3 sgm3/build.py --native
	python3 revenue/build.py
	python3 policy31/fit.py --fit --test
	python3 policy31/bundle.py
	node tests/policy31-worker.mjs
	$(MAKE) test31

.PHONY: test32 verify32 refit32
test32:
	node tests/ledger32.mjs
	node tests/ledger32-ui.mjs
	node ledger32/archive.mjs --offline
	node ledger32/report.mjs
	cmp build/32/summary.json ledger32/summary.json

verify32:
	node ledger32/capture.mjs
	node ledger32/archive.mjs
	node tests/ledger32-ui.mjs --live

refit32: | build
	python3 specialist/pack.py
	python3 sgm2/train.py
	python3 sgm3/build.py --native
	python3 revenue/build.py
	python3 ledger32/fit.py --fit --test
	python3 ledger32/bundle.py
	node tests/ledger32-worker.mjs
	$(MAKE) test32

.PHONY: test33 verify33 refit33
test33:
	node tests/investigate33.mjs
	node tests/investigate33-ui.mjs
	node investigate33/archive.mjs --offline
	node investigate33/report.mjs
	cmp build/33/summary.json investigate33/summary.json

verify33:
	node investigate33/capture.mjs
	node investigate33/archive.mjs
	node tests/investigate33-ui.mjs --live

refit33: | build
	python3 specialist/pack.py
	python3 sgm2/train.py
	python3 sgm3/build.py --native
	python3 revenue/build.py
	python3 investigate33/fit.py --fit --test
	node investigate33/wire.mjs
	python3 investigate33/bundle.py --direct
	node tests/investigate33-worker.mjs --direct --reject
	node tests/investigate33-worker.mjs --direct --alter
	node tests/investigate33-worker.mjs --direct --truncate
	node tests/investigate33-worker.mjs --direct
	python3 investigate33/bundle.py
	node tests/investigate33-worker.mjs
	$(MAKE) test33

.PHONY: testCashflow verifyCashflow
testCashflow:
	node tests/cashflow.mjs
	node cashflow/report.mjs
	cmp build/ce/summary.json cashflow/summary.json

verifyCashflow:
	node cashflow/nns.mjs --verify
	python3 cashflow/capture.py --verify
	node cashflow/settlements.mjs --verify
	node cashflow/registry.mjs --verify

.PHONY: test34 verify34 refit34
test34:
	node tests/parity34.mjs
	node tests/parity34-ui.mjs
	node parity34/report.mjs
	cmp build/34/summary.json parity34/summary.json
	cmp build/34/valuation.json parity34/valuation.json
	node parity34/prepare.mjs
	cmp build/34/train-worlds.json parity34/train-worlds.json

verify34:
	node tests/parity34-ui.mjs --live

refit34: | build
	python3 parity34/restore.py
	python3 parity34/fit.py --embed --fit --test
	python3 parity34/bundle.py
	node tests/parity34-worker.mjs
	$(MAKE) test34

.PHONY: test35 verify35 refit35
test35:
	node tests/valuation35.mjs
	node tests/valuation35-ui.mjs
	node valuation35/report.mjs
	cmp build/35/summary.json valuation35/summary.json
	cmp build/35/sensitivity.json valuation35/sensitivity.json
	node valuation35/prepare.mjs
	cmp build/35/train-worlds.json valuation35/train-worlds.json

verify35:
	node tests/valuation35-ui.mjs --live

refit35: | build
	python3 valuation35/restore.py
	python3 valuation35/fit.py --embed --fit --test
	python3 valuation35/bundle.py
	node tests/valuation35-worker.mjs
	$(MAKE) test35

.PHONY: test36 verify36 refit36
test36:
	node tests/premium36.mjs
	node tests/premium36-ui.mjs
	node premium36/report.mjs
	cmp build/36/summary.json premium36/summary.json
	node premium36/prepare.mjs
	cmp build/36/train-worlds.json premium36/train-worlds.json

verify36:
	node tests/premium36-ui.mjs --live

refit36: | build
	python3 premium36/restore.py
	python3 premium36/fit.py --embed --fit --test
	python3 premium36/bundle.py
	node tests/premium36-worker.mjs
	$(MAKE) test36

.PHONY: test37 verify37 refit37
test37:
	node tests/demand37.mjs
	node tests/demand37-ui.mjs
	node demand37/report.mjs
	cmp build/37/summary.json demand37/summary.json
	node demand37/prepare.mjs
	cmp build/37/train-worlds.json demand37/train-worlds.json

verify37:
	node tests/demand37-ui.mjs --live

refit37: | build
	python3 demand37/restore.py
	python3 demand37/fit.py --embed --fit --test
	python3 demand37/bundle.py
	node tests/demand37-worker.mjs
	$(MAKE) test37

.PHONY: test38 verify38 refit38
test38:
	node risk38/control.mjs --archive
	node tests/risk38.mjs
	node tests/risk38-ui.mjs
	node risk38/report.mjs
	cmp build/38/summary.json risk38/summary.json
	node risk38/prepare.mjs
	cmp build/38/train-worlds.json risk38/train-worlds.json

verify38:
	node risk38/control.mjs --verify
	node risk38/nns.mjs --verify
	node tests/risk38-ui.mjs --live

refit38: | build
	python3 risk38/restore.py
	python3 risk38/fit.py --embed --fit --test
	python3 risk38/bundle.py
	node tests/risk38-worker.mjs
	$(MAKE) test38

.PHONY: test39 verify39 refit39
test39:
	node tests/guard39.mjs
	node tests/guard39-ui.mjs
	node guard39/report.mjs
	cmp build/39/summary.json guard39/summary.json

verify39:
	node tests/guard39.mjs --live
	node tests/guard39-ui.mjs --live

refit39: | build
	python3 guard39/restore.py
	python3 guard39/fit.py --fit --test
	python3 guard39/bundle.py
	node tests/guard39-worker.mjs
	node guard39/exercise.mjs
	node guard39/exercise.mjs --candidate-test
	$(MAKE) test39

.PHONY: test40 verify40 refit40
test40:
	node tests/swarm40.mjs
	node tests/swarm40-ui.mjs
	node swarm40/report.mjs
	cmp build/40/summary.json swarm40/summary.json

verify40:
	node swarm40/nns.mjs --verify
	node tests/swarm40.mjs --live
	node tests/swarm40-ui.mjs --live

refit40:
	python3 swarm40/restore.py
	python3 swarm40/fit.py --fit --test
	python3 swarm40/validate.py
	python3 swarm40/bundle.py
	node tests/swarm40-worker.mjs
	$(MAKE) test40

.PHONY: test41 verify41 refit41
test41:
	node tests/swarm41.mjs
	node tests/swarm41-ui.mjs
	node swarm41/control.mjs
	node swarm41/report.mjs
	cmp build/41/summary.json swarm41/summary.json

verify41:
	node swarm41/control.mjs --live
	node tests/swarm41.mjs --live
	node tests/swarm41-ui.mjs --live

refit41:
	python3 swarm41/restore.py
	python3 swarm41/fit.py
	python3 swarm41/departments.py
	python3 swarm41/predict.py
	python3 swarm41/bundle.py
	node tests/departments41.mjs
	node tests/swarm41-worker.mjs
	$(MAKE) test41

.PHONY: test42 verify42 refit42 numeric42
numeric42:
	mkdir -p build/42
	g++ -O2 -std=c++20 tests/expert42-solver.cpp -o build/42/numeric
	node tests/expert42-numeric.mjs

test42: numeric42
	python3 expert42/author.py
	python3 expert42/families.py
	node tests/expert42.mjs
	node tests/expert42-ui.mjs
	node expert42/control.mjs
	node expert42/report.mjs
	cmp build/42/summary.json expert42/summary.json

verify42:
	node expert42/control.mjs --live
	node tests/expert42.mjs --live
	node tests/expert42-ui.mjs --live

refit42:
	python3 expert42/restore.py
	python3 expert42/author.py
	python3 expert42/fit.py
	python3 expert42/families.py
	python3 swarm41/departments.py
	python3 expert42/predict.py
	python3 expert42/challenge.py
	python3 expert42/adapt.py
	python3 expert42/adapt.py --test
	python3 expert42/bundle.py
	node tests/expert42-worker.mjs
	node expert42/blind.mjs smoke
	$(MAKE) test42

.PHONY: test43 proofs43 refit43 verify43
test43:
	node tests/formal43.mjs
	node tests/formal43-ui.mjs

proofs43:
	python3 formal43/attest.py

refit43: proofs43
	python3 expert42/restore.py
	python3 formal43/train.py
	node tests/formal43.mjs --refit

verify43: refit43 dashboard
	node tests/formal43-ui.mjs --bundle
	node formal43/live.mjs

.PHONY: test44 proofs44 refit44 verify44
test44:
	node tests/proof44.mjs
	node proof44/report.mjs
	cmp build/44/lines.json proof44/lines.json
	cmp build/44/DASHBOARD.md proof44/DASHBOARD.md
	node tests/proof44-ui.mjs

proofs44:
	python3 proof44/prove.py --audit
	python3 proof44/prove.py NC --guess 3
	python3 tests/proof44-checks.py

refit44: proofs44
	python3 expert42/restore.py
	python3 proof44/learn.py
	node tests/proof44.mjs --refit

verify44: refit44 test44 dashboard
	node tests/proof44-ui.mjs --bundle
	node tests/formal43-ui.mjs --bundle
	node proof44/live.mjs

.PHONY: test45 refit45 verify45
test45:
	node tests/learn45.mjs
	node learn45/report.mjs
	cmp build/45/DASHBOARD.md learn45/DASHBOARD.md
	node tests/learn45-ui.mjs

refit45:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	python3 learn45/train.py
	python3 learn45/score.py
	python3 learn45/grid.py
	python3 learn45/certificate.py
	python3 tests/learn45-checks.py

verify45: refit45 test45 dashboard
	node tests/learn45-ui.mjs --bundle
	node tests/proof44-ui.mjs --bundle
	$(MAKE) ui

.PHONY: test46 refit46 verify46
test46:
	node tests/curriculum46.mjs
	node curriculum46/report.mjs
	cmp build/46/DASHBOARD.md curriculum46/DASHBOARD.md
	node tests/curriculum46-ui.mjs

refit46:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	python3 curriculum46/proofs.py
	python3 curriculum46/train.py
	python3 curriculum46/score.py
	python3 curriculum46/certificate.py
	python3 tests/curriculum46-checks.py

verify46: refit46 test46 dashboard
	node tests/curriculum46-ui.mjs --bundle
	node tests/learn45-ui.mjs --bundle
	$(MAKE) ui

.PHONY: test47 refit47 verify47
test47:
	python3 tests/adapt47-checks.py
	node tests/adapt47.mjs
	node tests/adapt47-ui.mjs

refit47:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	python3 adapt47/common.py
	python3 adapt47/experiment.py
	python3 adapt47/generate.py

verify47: refit47 test47 dashboard
	node tests/adapt47-ui.mjs --bundle
	node tests/curriculum46-ui.mjs --bundle
	$(MAKE) ui

.PHONY: test48 refit48 verify48
test48:
	node tests/robust48.mjs
	node tests/robust48-ui.mjs
	node robust48/control-study.mjs
	node robust48/lab.mjs
	python3 robust48/bound.py

refit48:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	node robust48/lab.mjs --live
	python3 adapt47/common.py
	node robust48/synthesize.mjs
	python3 robust48/single.py
	python3 robust48/evidence.py
	python3 robust48/check.py
	python3 tests/robust48-checks.py
	node tests/robust48.mjs --full

verify48: refit48 test48 dashboard
	node tests/robust48-ui.mjs --bundle
	node tests/adapt47-ui.mjs --bundle
	$(MAKE) ui

.PHONY: test49 refit49 verify49
test49:
	node tests/rsi49.mjs
	node tests/rsi49-ui.mjs
	python3 tests/rsi49-checks.py

refit49:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	node robust48/lab.mjs --live
	python3 adapt47/common.py
	python3 rsi49/audit.py
	python3 rsi49/encode.py train
	node rsi49/lab.mjs train
	python3 rsi49/evolve.py
	python3 rsi49/audit.py receipts
	python3 rsi49/encode.py test
	node rsi49/lab.mjs test
	python3 rsi49/score.py
	python3 rsi49/diagnose.py
	node tests/rsi49.mjs --full
	python3 tests/rsi49-checks.py --full

verify49: refit49 test49 dashboard
	node tests/rsi49-ui.mjs --bundle
	node tests/robust48-ui.mjs --bundle
	$(MAKE) ui

.PHONY: test50 refit50 verify50
test50:
	node tests/memory50.mjs
	node tests/memory50-ui.mjs
	python3 tests/memory50-checks.py

refit50:
	python3 expert42/restore.py
	python3 learn45/features.py
	node learn45/lab.mjs
	node robust48/lab.mjs --live
	python3 adapt47/common.py
	python3 rsi49/audit.py
	python3 rsi49/encode.py train
	node rsi49/lab.mjs train
	python3 rsi49/encode.py test
	node rsi49/lab.mjs test
	python3 memory50/audit50.py
	python3 memory50/run.py
	python3 memory50/audit50.py receipts
	python3 memory50/fresh.py
	node memory50/lab.mjs
	python3 memory50/score50.py
	node tests/memory50.mjs --full
	python3 tests/memory50-checks.py --full

verify50: refit50 test50 dashboard
	node tests/memory50-ui.mjs --bundle
	node tests/rsi49-ui.mjs --bundle
	$(MAKE) ui

.PHONY: prepare51 refit51 evaluate51 test51 verify51
prepare51:
	python3 expert42/restore.py
	python3 sgm/train.py --native --replay
	python3 sgm2/train.py --native
	python3 sgm3/build.py
	python3 sgm3/lessons.py

refit51: prepare51
	python3 gen51/data.py
	python3 gen51/build.py
	node gen51/receipt.mjs local
	node gen51/receipt.mjs --full

evaluate51: prepare51
	node gen51/fixtures.mjs
	python3 gen51/infer.py
	python3 gen51/prior.py
	node gen51/score.mjs
	python3 rsi49/encode.py train
	node rsi49/lab.mjs train
	python3 gen51/payment.py
	python3 gen51/audit.py
	node gen51/forward.mjs

test51:
	mkdir -p build/51
	node gen51/receipt.mjs
	node tests/gen51.mjs
	node tests/gen51-ui.mjs

verify51: evaluate51 test51 dashboard
	node tests/gen51-ui.mjs --bundle
	node tests/memory50-ui.mjs --bundle
	$(MAKE) ui
