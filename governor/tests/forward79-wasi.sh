#!/usr/bin/env bash
set -euo pipefail
moc -wasi-system-api --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --release -o build/79/training.wasm tests/Forward79.mo
node --input-type=module <<'JS' >build/79/actual.txt
import {readFileSync as read} from 'node:fs';
import {WASI} from 'node:wasi';
const wasi=new WASI({version:'preview1',args:[],env:{},preopens:{}});
const {instance}=await WebAssembly.instantiate(read('build/79/training.wasm'),wasi.getImportObject());
const status=wasi.start(instance);
if(status)throw Error('Lab simulator exit '+status);
JS
tr -d '\n' <build/79/actual.txt | tr '~' '\n' | cmp - build/79/expected.txt
