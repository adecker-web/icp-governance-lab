"""Encode each description with the pinned SSGI decoder. Do not use histories as prompts."""
import sys
from cases import out, texts, sha, save, require

sys.path.insert(0, 'expert42')
from fit import np, forward
from predict import heads


def local(raw):
    h = np.frombuffer(raw, dtype='<i2').astype('int64').reshape(48, 576)
    weights = heads().astype('int64')
    outputs = np.stack([h[:, (73*np.arange(192)+113*k) % 576] @ w[:192] + 256*w[-1] > 0
                        for k, w in enumerate(weights)], axis=1)
    return [x.tobytes().hex() for x in np.packbits(outputs, axis=1, bitorder='little')]


if __name__ == '__main__':
    require(__debug__ and len(set(texts)) == 48, 'Invalid decoder settings')
    x = np.frombuffer(forward([(0, t) for t in texts]), dtype='<f4').reshape(48, 576)
    require(np.isfinite(x).all(), 'Invalid decoder features')
    raw = np.clip(x*256, -32767, 32767).astype('<i2').tobytes()
    (out / 'vectors.bin').write_bytes(raw)
    save('local.json', dict(texts=texts, features=sha(raw), votes=local(raw)))
    print('Frozen decoder', sha(raw), '48 distinct prompts')
