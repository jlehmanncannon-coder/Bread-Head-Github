#!/usr/bin/env python3
"""Spectrogram + waveform PNGs for many WAVs in one process (numpy + PIL).

Usage: python3 -I spectro.py list.txt     (each line: <wav path>\t<png path>)

Log-frequency axis 30 Hz - 20 kHz, 90 dB range, time axis in seconds, waveform strip above
(linear amplitude, red where |x| > 0.89 = within 1 dB of full scale).
ffmpeg's showspectrumpic was tried first; at log intensity it drew a spurious steady line
that the data does not contain (checked with an STFT), so the sheets use this instead.
"""
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw

W, HS, HW = 640, 240, 64
FMIN, FMAX, DR = 30.0, 20000.0, 90.0


def colormap(v):
    # v in 0..1 -> magma-like RGB
    stops = np.array([[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]], float)
    x = np.clip(v, 0, 1) * (len(stops) - 1)
    i = np.minimum(np.floor(x).astype(int), len(stops) - 2)
    f = (x - i)[..., None]
    return (stops[i] * (1 - f) + stops[i + 1] * f).astype(np.uint8)


def render(wav_path, png_path):
    w = wave.open(wav_path)
    sr, n, nc = w.getframerate(), w.getnframes(), w.getnchannels()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).reshape(-1, nc).astype(float).mean(axis=1) / 32768.0
    dur = max(n / sr, 1e-3)
    N = 2048
    hop = max(64, int((n - N) / W) + 1) if n > N else 64
    xp = np.concatenate([np.zeros(N // 2), x, np.zeros(N)])
    win = np.hanning(N)
    cols = []
    for c in range(W):
        s = int(c * n / W)
        seg = xp[s:s + N]
        if len(seg) < N:
            seg = np.pad(seg, (0, N - len(seg)))
        cols.append(np.abs(np.fft.rfft(seg * win)) ** 2)
    S = np.array(cols).T  # freq x time
    freqs = np.fft.rfftfreq(N, 1 / sr)
    # map rows to log frequency
    rows = FMIN * (FMAX / FMIN) ** (np.arange(HS)[::-1] / (HS - 1))
    idx = np.clip(np.searchsorted(freqs, rows), 1, len(freqs) - 1)
    img = S[idx, :]
    ref = (np.sum(win) ** 2) / 4
    dbv = 10 * np.log10(img / ref + 1e-20)
    v = (dbv + DR) / DR
    spec = colormap(v)
    out = Image.new('RGB', (W, HW + HS + 14), (16, 16, 16))
    out.paste(Image.fromarray(spec, 'RGB'), (0, HW))
    d = ImageDraw.Draw(out)
    # waveform strip: min/max per column
    mid = HW // 2
    for c in range(W):
        a, b = int(c * n / W), int((c + 1) * n / W) + 1
        seg = x[a:b] if b > a else x[a:a + 1]
        if len(seg) == 0:
            continue
        mx, mn = float(seg.max()), float(seg.min())
        col = (255, 80, 80) if max(abs(mx), abs(mn)) > 0.89 else (127, 211, 255)
        d.line([(c, mid - mx * (mid - 1)), (c, mid - mn * (mid - 1))], fill=col)
    # frequency gridlines
    for f in (100, 1000, 10000):
        y = HW + int((1 - np.log(f / FMIN) / np.log(FMAX / FMIN)) * (HS - 1))
        d.line([(0, y), (6, y)], fill=(200, 200, 200))
        d.text((8, y - 6), f'{f // 1000}k' if f >= 1000 else str(f), fill=(200, 200, 200))
    # time ticks
    step = 0.1 if dur <= 1.5 else 0.5 if dur <= 6 else 1.0 if dur <= 15 else 5.0
    t = 0.0
    while t <= dur + 1e-9:
        xx = int(t / dur * (W - 1))
        d.line([(xx, HW + HS), (xx, HW + HS + 4)], fill=(200, 200, 200))
        if abs((t / step) % (5 if step < 1 else 1)) < 1e-6 or step >= 1:
            d.text((min(xx + 2, W - 30), HW + HS + 2), f'{t:g}s', fill=(200, 200, 200))
        t += step
    out.save(png_path)


if __name__ == '__main__':
    with open(sys.argv[1]) as fh:
        for line in fh:
            line = line.rstrip('\n')
            if not line:
                continue
            wp, pp = line.split('\t')
            try:
                render(wp, pp)
            except Exception as e:  # keep going; report
                print('spectro failed', wp, e, file=sys.stderr)
