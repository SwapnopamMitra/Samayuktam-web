import numpy as np

TOTAL_ELEMENTS = 1_000_000_000
CHUNK_SIZE = 25_000_000
OUTPUT_FILE = "floats_1bil.bin"
SEED = 1_000_000_000

rng = np.random.default_rng(SEED)

with open(OUTPUT_FILE, "wb") as f:
    for _ in range(TOTAL_ELEMENTS // CHUNK_SIZE):
        chunk = rng.uniform(-1000.0, 1000.0, size=CHUNK_SIZE).astype(np.float32)
        chunk += 0.0
        f.write(chunk.tobytes())

print(f"Done. Wrote {TOTAL_ELEMENTS} float32 values to {OUTPUT_FILE} (seed {SEED}).")
