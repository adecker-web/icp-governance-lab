#!/usr/bin/env bash
set -euo pipefail
moc -wasi-system-api --package core "$CORE" --release -o build/119/training.wasm tests/Adaptive119.mo
node --input-type=module <<'JS' >build/119/actual.txt
import {readFileSync as read} from 'node:fs';
import {WASI} from 'node:wasi';
const wasi=new WASI({version:'preview1',args:[],env:{},preopens:{}});
const {instance}=await WebAssembly.instantiate(read('build/119/training.wasm'),wasi.getImportObject());
const status=wasi.start(instance);
if(status)throw Error('Lab simulator exit '+status);
JS
tr -d '\n' <build/119/actual.txt | tr '|' '\n' | cmp - build/119/expected.txt
