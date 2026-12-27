"""Records Shruti's fixed lines with Kokoro, a free voice model (Apache 2.0).

  1. Download and unpack kokoro-multi-lang-v1_0.tar.bz2 from github.com/k2-fsa/sherpa-onnx/releases (tag tts-models)
  2. pip install numpy onnxruntime phonemizer-fork espeakng-loader regex && pip install --no-deps misaki
  3. npx tsx scripts/voice/lines.ts > lines.json
  4. python3 scripts/voice/record.py lines.json path/to/kokoro-multi-lang-v1_0     (needs ffmpeg)
"""
import json, re, subprocess, sys
from pathlib import Path
import espeakng_loader, numpy as np, onnxruntime as ort
from phonemizer.backend.espeak.wrapper import EspeakWrapper

EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from misaki import espeak  # noqa: E402

ROOT, RATE = Path(__file__).resolve().parents[2], 24000
lines, model = json.loads(Path(sys.argv[1]).read_text('utf8')), Path(sys.argv[2])
net = ort.InferenceSession(str(model / 'model.onnx'), providers=['CPUExecutionProvider'])
voices = np.fromfile(model / 'voices.bin', np.float32).reshape(-1, 510, 1, 256)
tokens = {(k or ' '): int(i) for k, i in (l.rstrip('\n').rsplit(' ', 1) for l in open(model / 'tokens.txt', encoding='utf8'))}
spell = {'hi': espeak.EspeakG2P(language='hi'), 'en': espeak.EspeakG2P(language='en-us')}
VOICE = {'hi': voices[31], 'en': voices[3] * .7 + voices[2] * .3}  # hf_alpha; af_heart with a little af_bella
SPEED = {'hi': .94, 'en': .95}
SAY = [('Shruti', 'Shrooti'), (' AI ', ' A.I. '), ('3D', 'three D'), ('एआई', 'ए आई')]

def speak(text, lang):
    for a, b in SAY: text = text.replace(a, b)
    out = []
    for part in re.findall(r'[^.!?।]+(?:[.!?।]+(?=\s|$)|$|[.!?।](?=\S)[^.!?।]*)+', text):
        p = spell[lang](part.strip()); p = p if isinstance(p, str) else p[0]; ids = [tokens[c] for c in p if c in tokens]
        a = net.run(None, {'tokens': np.array([[0, *ids, 0]], np.int64), 'style': VOICE[lang][min(len(ids), 509)].astype(np.float32), 'speed': np.array([SPEED[lang]], np.float32)})[0].squeeze()
        loud = np.flatnonzero(np.abs(a) > .008); a = a[max(0, loud[0] - 1200):loud[-1] + 2400]
        out += [a, np.zeros(int(RATE * .16), np.float32)]
    return np.concatenate(out[:-1])

folder = ROOT / 'public/voice'; folder.mkdir(exist_ok=True); want = {l['id'] for l in lines}
for f in folder.glob('*.mp3'):
    if f.stem not in want: f.unlink()
for l in lines:
    f = folder / f"{l['id']}.mp3"
    if f.exists() and '--all' not in sys.argv: continue
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=9', '-ar', str(RATE), '-b:a', '64k', str(f)], input=speak(l['text'], l['lang']).astype(np.float32).tobytes(), check=True)
(ROOT / 'src/content/voice.json').write_text(json.dumps(sorted(want)) + '\n')
print(len(lines), 'lines,', sum(f.stat().st_size for f in folder.glob('*.mp3')) // 1024, 'KB')
