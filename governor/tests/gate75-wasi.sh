#!/usr/bin/env bash
set -euo pipefail
moc -wasi-system-api --package core "$CORE" --release -o build/75/gate.wasm tests/Gate75.mo
node --input-type=module <<'JS'
import {readFileSync as read} from 'node:fs';
import {WASI} from 'node:wasi';
const wasi=new WASI({version:'preview1',args:[],env:{},preopens:{}});
const {instance}=await WebAssembly.instantiate(read('build/75/gate.wasm'),wasi.getImportObject());
if(wasi.start(instance)!==0)throw Error('Motoko gate failed');
JS
