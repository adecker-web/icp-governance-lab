#!/usr/bin/env bash
set -euo pipefail
moc -wasi-system-api --package core "$CORE" --release -o build/108/training.wasm tests/Mix108.mo
node --input-type=module <<'JS' >build/108/actual.txt
import {readFileSync as read} from 'node:fs';
import {WASI} from 'node:wasi';
const wasi=new WASI({version:'preview1',args:[],env:{},preopens:{}});
const {instance}=await WebAssembly.instantiate(read('build/108/training.wasm'),wasi.getImportObject());
const status=wasi.start(instance);
if(status)throw Error('Lab simulator exit '+status);
JS
tr -d '\n' <build/108/actual.txt | tr '|' '\n' | cmp - build/108/expected.txt
