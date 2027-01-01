#!/usr/bin/env bash
set -euo pipefail
moc -wasi-system-api --package core "$CORE" --release -o build/92/training.wasm tests/Intent92.mo
node --input-type=module <<'JS' >build/92/actual.txt
import {readFileSync as read} from 'node:fs';
import {WASI} from 'node:wasi';
const wasi=new WASI({version:'preview1',args:[],env:{},preopens:{}});
const {instance}=await WebAssembly.instantiate(read('build/92/training.wasm'),wasi.getImportObject());
const status=wasi.start(instance);
if(status)throw Error('Lab simulator exit '+status);
JS
tr -d '\n' <build/92/actual.txt | tr '|' '\n' | cmp - build/92/expected.txt
