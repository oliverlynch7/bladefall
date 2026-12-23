"""Run with numpy and soundfile after recording. No audio decode on the game thread."""
from pathlib import Path
import base64, json, re
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1] / 'public/3d'
VOICES = ROOT / 'npc-voices'
cast = json.loads((VOICES / 'manifest.json').read_text(encoding='utf8'))['lines']
direction = json.loads((VOICES / 'direction.json').read_text(encoding='utf8'))
assert set(cast) == set(direction)
FPS = 25

def analyse(path):
    samples, rate = sf.read(path, always_2d=True)
    x = samples.mean(axis=1)
    step = round(rate / FPS)
    x = np.pad(x, (0, -len(x) % step)).reshape(-1, step)
    db = 20 * np.log10(np.maximum(1e-6, np.sqrt((x*x).mean(axis=1))))
    ceiling = np.percentile(db, 95)
    floor = min(ceiling-19, max(ceiling-34, np.percentile(db, 8)+6))
    loud = np.clip((db-floor)/(ceiling-floor), 0, 1)
    energy = abs(np.fft.rfft(x*np.hanning(step)))**2
    freq = np.fft.rfftfreq(step, 1/rate)
    def band(a, b):
        return energy[:, (freq>=a) & (freq<b)].sum(axis=1)
    bass, vowels, bright, hiss = band(90,420), band(420,1200), band(1200,3500), band(3500,9000)
    # Acoustic cues, not a phonetic transcript. Reduce jaw travel for hums and sibilants.
    total = bass+vowels+bright+hiss+1e-10
    openness = loud * np.clip(.20 + 1.25*np.sqrt(vowels/total) - .32*hiss/total, .13, 1)
    spread = np.clip(.16 + 1.15*np.sqrt(bright/total) + .45*hiss/total, 0, 1)
    frames = np.round(openness*15) + np.round(spread*3)*16 + np.round(loud**2*3)*64
    return base64.b64encode(frames.astype('uint8')).decode(), loud

def beats(text, code, loud):
    # Align shifts of intent to nearby vocal pauses. Single directions still
    # allow question intonation and a return to the character's resting pose.
    chunks = [x.strip() for x in re.split(r'(?<=[.?!])\s+', text) if x.strip()]
    count = max(len(chunks), len(code))
    weights = [len(c) for c in chunks] if count == len(chunks) else [1]*count
    cues = []
    for i in range(count):
        mood = code[round(i*(len(code)-1)/max(count-1,1))]
        if len(code)==1 and len(chunks)==count and chunks[i].endswith('?') and mood in 'dtwh':
            mood = 'q'
        if cues and cues[-1][1]==mood:
            continue
        frame = 0
        if i:
            at = round(len(loud)*sum(weights[:i])/sum(weights))
            radius = min(12, max(1, len(loud)//(count*3)))
            frame = min(range(max(1,at-radius), min(len(loud),at+radius+1)),
                        key=lambda j: loud[j]+.028*abs(at-j))
        cues.append([frame,mood])
    return cues

tracks = {}
for key, item in cast.items():
    path = ROOT / item['audio']
    data, loud = analyse(path)
    tracks[key] = [path.name, data, beats(item['text'], direction[key], loud)]
(VOICES / 'performance.json').write_text(json.dumps(dict(fps=FPS, tracks=tracks),separators=(',',':'))+'\n',encoding='utf8')
print(len(tracks), 'recordings analysed')
