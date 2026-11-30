"""
Generates the game's three sound effects as small mono WAV files, so there are no third-party
assets to license. Deterministic: running it again produces identical files.

    python3 scripts/make-sounds.py

To use recorded sounds instead, replace the files in assets/sounds/ with clips of the same names.
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"


def write(name, samples, peak=0.7):
    # Normalise, fade the last 5ms so nothing clicks, and save as 16-bit mono.
    top = max(abs(s) for s in samples) or 1.0
    fade = int(RATE * 0.005)
    out = []
    for i, s in enumerate(samples):
        gain = min(1.0, (len(samples) - i) / fade)
        out.append(int(max(-1.0, min(1.0, s / top * peak * gain)) * 32767))
    path = OUT / f"{name}.wav"
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(struct.pack(f"<{len(out)}h", *out))
    print(f"{path.relative_to(OUT.parent.parent)}  {len(out) / RATE * 1000:.0f}ms")


def drop():
    """A soft wooden clack: two quickly decaying tones and a tiny burst of softened noise."""
    rnd = random.Random(3)
    n = int(RATE * 0.08)
    noise, smooth = [], 0.0
    for _ in range(n):
        smooth += (rnd.uniform(-1, 1) - smooth) * 0.25  # low-pass, so it's a thud, not a hiss
        noise.append(smooth)
    out = []
    for i in range(n):
        t = i / RATE
        body = math.sin(2 * math.pi * 820 * t) + 0.45 * math.sin(2 * math.pi * 1640 * t)
        out.append(body * math.exp(-t / 0.014) + noise[i] * 1.6 * math.exp(-t / 0.004))
    return out


def pop():
    """A bubbly pop: a quick upward pitch sweep with a soft click at the start."""
    n = int(RATE * 0.12)
    out, phase = [], 0.0
    for i in range(n):
        t = i / RATE
        freq = 380 + 900 * (1 - math.exp(-t / 0.02))
        phase += 2 * math.pi * freq / RATE
        attack = min(1.0, t / 0.003)
        out.append(math.sin(phase) * attack * math.exp(-t / 0.035))
    return out


def win():
    """A bright little chime: C5, E5, G5, then C6 held, each note a soft bell tone."""
    notes = [(523.25, 0.00), (659.25, 0.10), (783.99, 0.20), (1046.50, 0.30)]
    n = int(RATE * 0.85)
    out = [0.0] * n
    for k, (freq, start) in enumerate(notes):
        decay = 0.35 if k == len(notes) - 1 else 0.12
        for i in range(int(RATE * start), n):
            t = i / RATE - start
            attack = min(1.0, t / 0.006)
            tone = math.sin(2 * math.pi * freq * t) + 0.3 * math.sin(2 * math.pi * freq * 2 * t)
            out[i] += tone * attack * math.exp(-t / decay)
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    write("drop", drop(), peak=0.55)
    write("pop", pop(), peak=0.65)
    write("win", win(), peak=0.7)
