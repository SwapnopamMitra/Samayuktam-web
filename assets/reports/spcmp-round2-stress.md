
# SPCMP / PCMP Round 2: self-run stress report

Generated 2026-12-08 09:22 UTC. Run started 2026-12-07T20:09:06Z, last suite finished 2026-12-07T21:09:32Z. Profile standard, seed 20261207, same four binaries as Round 1.

## 1. Summary

| suite | verdict | what happened | seconds | ran on |
|---|---|---|---|---|
| Size sweep | PASS | 7/7 sizes clean | 12.3 | AMD EPYC 7B12 (c6e4014a6308) |
| Workload zoo | PASS | 24/24 shapes clean | 98.6 | AMD EPYC 7B12 (c6e4014a6308) |
| Special values and raw bytes | REVIEW | 43 cases: 0 failing, 12 to review (collapse/length behaviour per contract) | 20.2 | Intel(R) Xeon(R) CPU @ 2.20GHz (be95cf458593) |
| Determinism under hostile environments | PASS | 41/42 byte-identical, 0 different/crashed, 1 refused cleanly under a memory cap | 19.5 | AMD EPYC 7B12 (c6e4014a6308) |
| Crash safety and resource starvation | REVIEW | 32 kills, 4 disk caps, 18 memory caps, 160 header bombs, 16 CLI cases; partial ACCEPTED 0, header/CLI failures 0 | 73.0 | Intel(R) Xeon(R) CPU @ 2.20GHz (be95cf458593) |
| Two-layer assurance | REVIEW | 6 grid scenarios, 7 signed-garbage cases, 5 rotation cases; unexpected outcomes: 0 | 26.5 | Intel(R) Xeon(R) CPU @ 2.20GHz (be95cf458593) |
| Fuzzing at scale | PASS | 4999 mutated pairs, 0 accepted by verify_v2 (excluding 1 whitespace-only manifest edits), 0 crashes, 0 hangs | 517.5 | Intel(R) Xeon(R) CPU @ 2.20GHz (be95cf458593) |
| Alternatives, bit-flip and cost | INFO | 6 datasets x 19 codecs; SPCMP accepted-and-wrong: 0 | 1382.4 | Intel(R) Xeon(R) CPU @ 2.20GHz (be95cf458593) |
| OVERALL | REVIEW |  | 2150.0 |  |

NOTE: this report combines suites that ran on different machines (a resumed Colab session got a different VM). Timings and memory are comparable only within a machine; correctness, determinism and security results are machine-independent by design, and identical results on different CPUs are extra evidence of that.

### Headline numbers

| measure | value |
|---|---|
| Distinct data shapes | 24 |
| Input sizes | 4, 8, 64, 4096, 1048576, 16777216, 134217728 bytes |
| Special-value / odd-length cases | 43 |
| Environment variants, byte-identical artifact | 41/42 |
| Interrupted runs | 32 |
| Attacker scenarios (grid, signed garbage, rotation, extras) | 23 |
| Fuzzed artifact/manifest pairs | 4999 |
| Fuzzed pairs accepted by verify_v2 (excluding whitespace-only manifest edits) | 0 |
| Alternative codecs compared | 19 |

## 2. What this run does and does not show

Shows: behaviour of the unchanged binaries over many data shapes and sizes, deliberately hostile execution environments, interrupted and resource-starved runs, a grid of attacker scenarios separating the two assurance layers, tens of thousands of seeded mutations (profile dependent), and a like-for-like comparison with common codecs on identical data.

This is a self-run test by the developer. It is not an independent third-party audit.

Does not show: behaviour on real customer data (all inputs are synthetic or random); cross-machine determinism (that was Round 1; this run is one VM, so determinism here means across settings, not across hardware); timing precision (shared cloud VM, single runs); that glibc tunables really disabled the CPU features they name (best effort). Compression ratio is lower than the best general codecs on structured data and the tables above say so. NaN and -0.0 are outside the contract and collapse to fixed values; customers are told to sanitise first, and the special-values suite shows exactly what happens when they do not.

## 3. Environment

| field | value |
|---|---|
| hostname | c6e4014a6308 |
| cpu_model | AMD EPYC 7B12 |
| logical_cores | 2 |
| arch | x86_64 |
| mem_total_kb | 13286932 |
| os | Linux-6.6.159+-x86_64-with-glibc2.39 |
| kernel | 6.6.159+ |
| python | 3.13.18 |
| is_colab | True |
| fingerprint | 90f41296f79614fcdf45c053bc4578984721da2e866b007af8e047582358b264 |

Compared with sign_machine1.json from Round 1: this VM is a different machine (CPU there: Intel(R) Xeon(R) CPU @ 2.20GHz; here: AMD EPYC 7B12).

| binary | sha256 |
|---|---|
| spcmp | 9cc4e885eec1f1d3283959197b80e7403d05191bed52c112e77c98f31d9efb62 |
| pcmp_sign | 56ac91f7bb300203636831d288a40da7944b3b93fcf178b65e0a6affa614de38 |
| verify | dbaf1b02f2731594d5eabc2de7fa6cd96ebcd5726811033f4999e38f1a3089c7 |
| verify_v2 | 1c0c09b1773c5d126043b98abdba5636fd4de51a53e443494917c7535ee47b50 |

Compare these hashes with the Round 1 binaries to prove the same tools were tested.

## 4. Results

## Size sweep: 4 bytes to the largest size run

Random Gaussian float32 at each size, full pipeline: sort, sign, verify, verify_v2, unsort, compare bytes, re-sort and compare the artifact.

| case | input | .pcmp | ratio | sort s | verify_v2 s | unsort s | sort RSS MB | bit-exact | all checks ok |
|---|---|---|---|---|---|---|---|---|---|
| 4 B | 0.00 MiB | 0.00 MiB | 0.04x | 0.00 | 0.00 | 0.01 | 1 | yes | yes |
| 8 B | 0.00 MiB | 0.00 MiB | 0.08x | 0.00 | 0.01 | 0.02 | 0 | yes | yes |
| 64 B | 0.00 MiB | 0.00 MiB | 0.39x | 0.01 | 0.00 | 0.01 | 4 | yes | yes |
| 4096 B | 0.00 MiB | 0.00 MiB | 1.05x | 0.02 | 0.00 | 0.01 | 4 | yes | yes |
| 1048576 B | 1.00 MiB | 0.87 MiB | 1.14x | 0.01 | 0.02 | 0.02 | 10 | yes | yes |
| 16777216 B | 16.00 MiB | 14.00 MiB | 1.14x | 0.12 | 0.08 | 0.12 | 55 | yes | yes |
| 134217728 B | 128.00 MiB | 112.73 MiB | 1.14x | 3.33 | 0.73 | 1.49 | 398 | yes | yes |

## Workload zoo: 24 unlike data shapes at 64 MiB each

Every shape is valid under the SPCMP contract (no NaN, no -0.0). Same pipeline as the size sweep. Ratio below 1.00x means the artifact is larger than the input.

| case | input | .pcmp | ratio | sort s | verify_v2 s | unsort s | sort RSS MB | bit-exact | all checks ok |
|---|---|---|---|---|---|---|---|---|---|
| company_mix | 64.00 MiB | 15.77 MiB | 4.06x | 0.57 | 0.24 | 0.68 | 225 | yes | yes |
| gaussian_embeddings | 64.00 MiB | 56.14 MiB | 1.14x | 0.82 | 0.31 | 0.48 | 205 | yes | yes |
| uniform_01 | 64.00 MiB | 53.56 MiB | 1.19x | 1.38 | 0.50 | 0.63 | 206 | yes | yes |
| high_entropy_raw_words | 64.00 MiB | 66.95 MiB | 0.96x | 0.56 | 0.35 | 0.67 | 206 | yes | yes |
| already_sorted | 64.00 MiB | 5.71 MiB | 11.20x | 0.85 | 0.19 | 0.66 | 110 | yes | yes |
| reverse_sorted | 64.00 MiB | 8.30 MiB | 7.71x | 2.41 | 0.22 | 0.71 | 111 | yes | yes |
| constant | 64.00 MiB | 0.01 MiB | 8120.63x | 0.13 | 0.12 | 0.41 | 102 | yes | yes |
| binary_flags | 64.00 MiB | 4.02 MiB | 15.93x | 1.04 | 0.21 | 0.62 | 204 | yes | yes |
| zipf_ids | 64.00 MiB | 16.70 MiB | 3.83x | 1.08 | 0.24 | 0.50 | 206 | yes | yes |
| int16_values | 64.00 MiB | 35.27 MiB | 1.81x | 0.42 | 0.27 | 0.82 | 204 | yes | yes |
| all_distinct_permutation | 64.00 MiB | 48.01 MiB | 1.33x | 0.34 | 0.23 | 0.44 | 203 | yes | yes |
| random_walk_timeseries | 64.00 MiB | 53.50 MiB | 1.20x | 0.97 | 0.38 | 0.73 | 206 | yes | yes |
| finance_ticks | 64.00 MiB | 56.41 MiB | 1.13x | 0.69 | 0.32 | 0.46 | 206 | yes | yes |
| sensor_sine_noise | 64.00 MiB | 29.60 MiB | 2.16x | 0.43 | 0.24 | 0.67 | 205 | yes | yes |
| extreme_magnitudes | 64.00 MiB | 66.85 MiB | 0.96x | 0.45 | 0.34 | 0.48 | 200 | yes | yes |
| subnormals | 64.00 MiB | 51.78 MiB | 1.24x | 1.40 | 0.33 | 0.48 | 205 | yes | yes |
| max_min_values | 64.00 MiB | 8.81 MiB | 7.26x | 0.74 | 0.23 | 0.64 | 204 | yes | yes |
| sparse_99pct_zeros | 64.00 MiB | 1.06 MiB | 60.52x | 0.42 | 0.15 | 0.46 | 205 | yes | yes |
| organ_pipe | 64.00 MiB | 48.01 MiB | 1.33x | 0.63 | 0.37 | 0.49 | 205 | yes | yes |
| sawtooth | 64.00 MiB | 0.03 MiB | 1909.27x | 0.44 | 0.15 | 0.47 | 204 | yes | yes |
| nearly_sorted_1pct_swaps | 64.00 MiB | 9.31 MiB | 6.88x | 1.60 | 0.26 | 0.68 | 205 | yes | yes |
| equal_runs | 64.00 MiB | 0.38 MiB | 166.33x | 0.58 | 0.14 | 0.42 | 204 | yes | yes |
| dna_like_codes | 64.00 MiB | 0.99 MiB | 64.43x | 0.67 | 0.16 | 0.43 | 204 | yes | yes |
| multilingual_text | 64.00 MiB | 28.15 MiB | 2.27x | 0.47 | 0.24 | 0.79 | 205 | yes | yes |

Shapes where the artifact is larger than the input: high_entropy_raw_words, extreme_magnitudes. This is the honest cost of carrying the ordering proof on incompressible data.

Best ratio: constant at 8120.63x.

## Special float values, arbitrary bytes and odd lengths

This closes the Round 1 gap: raw words that decode to NaN, -0.0 or Inf were never fed to the tool, because the generator sanitised them first. Here they are fed in directly, one in 16k words, every word, and as arbitrary random bytes. COLLAPSED means the round trip changed the value, but always the same way (a deterministic mapping); that is the documented contract and customers are told to sanitise first. CORRUPTED would mean an inconsistent change and is a failure.

| behaviour | cases |
|---|---|
| ACCEPTED | 18 |
| COLLAPSED | 12 |

| pattern | mode | bits | behaviour | deterministic | verify_v2 rc | detail |
|---|---|---|---|---|---|---|
| quiet NaN (+) | one in 16k words | 0x7FC00000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| quiet NaN (+) | every word | 0x7FC00000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| quiet NaN (-) | one in 16k words | 0xFFC00000 | COLLAPSED (deterministic value mapping) | yes | 0 | 0xFFC00000 -> 0x7FC00000 (x1) |
| quiet NaN (-) | every word | 0xFFC00000 | COLLAPSED (deterministic value mapping) | yes | 0 | 0xFFC00000 -> 0x7FC00000 (x16384) |
| signalling NaN | one in 16k words | 0x7F800001 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7F800001 -> 0x7FC00000 (x1) |
| signalling NaN | every word | 0x7F800001 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7F800001 -> 0x7FC00000 (x16384) |
| NaN with payload | one in 16k words | 0x7FC12345 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7FC12345 -> 0x7FC00000 (x1) |
| NaN with payload | every word | 0x7FC12345 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7FC12345 -> 0x7FC00000 (x16384) |
| negative NaN with payload | one in 16k words | 0xFFDEADBE | COLLAPSED (deterministic value mapping) | yes | 0 | 0xFFDEADBE -> 0x7FC00000 (x1) |
| negative NaN with payload | every word | 0xFFDEADBE | COLLAPSED (deterministic value mapping) | yes | 0 | 0xFFDEADBE -> 0x7FC00000 (x16384) |
| -0.0 | one in 16k words | 0x80000000 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x80000000 -> 0x00000000 (x1) |
| -0.0 | every word | 0x80000000 | COLLAPSED (deterministic value mapping) | yes | 0 | 0x80000000 -> 0x00000000 (x16384) |
| +Inf | one in 16k words | 0x7F800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| +Inf | every word | 0x7F800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| -Inf | one in 16k words | 0xFF800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| -Inf | every word | 0xFF800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| smallest subnormal | one in 16k words | 0x00000001 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| smallest subnormal | every word | 0x00000001 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| largest subnormal | one in 16k words | 0x007FFFFF | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| largest subnormal | every word | 0x007FFFFF | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| negative subnormal | one in 16k words | 0x80000001 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| negative subnormal | every word | 0x80000001 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| smallest normal | one in 16k words | 0x00800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| smallest normal | every word | 0x00800000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| largest normal | one in 16k words | 0x7F7FFFFF | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| largest normal | every word | 0x7F7FFFFF | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| +0.0 (control) | one in 16k words | 0x00000000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| +0.0 (control) | every word | 0x00000000 | ACCEPTED (bit-exact round trip) | yes | 0 |  |
| all patterns mixed (560 specials in 16k words) | mixed | - | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7FC12345 -> 0x7FC00000 (x40) |
| 16 MiB of arbitrary random bytes | raw bytes | - | COLLAPSED (deterministic value mapping) | yes | 0 | 0x7F85AFE2 -> 0x7FC00000 (x2) |

Arbitrary bytes: 16 MiB of arbitrary random bytes; 16356 words with an all-ones exponent (NaN or Inf) and 0 words equal to -0.0. Result: COLLAPSED (deterministic value mapping). Changed words: 16356 across 16347 distinct input values.

### Odd file lengths

| file | behaviour | deterministic | detail |
|---|---|---|---|
| file of 0 bytes | REFUSED | - | [Error] input file is empty: /content/r2_work/special/len_0.bin |
| file of 1 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 2 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 3 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 4 bytes | ACCEPTED (bit-exact round trip) | yes |  |
| file of 5 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 7 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 8 bytes | ACCEPTED (bit-exact round trip) | yes |  |
| file of 9 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 4095 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 4096 bytes | ACCEPTED (bit-exact round trip) | yes |  |
| file of 4097 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |
| file of 65537 bytes | REFUSED | - | PCMP input size not divisible by 4 bytes |

## Determinism under hostile environments

One 32 MiB input sorted 42 ways: core pinning, thread counts, locales, time zones, allocator poisoning, disabled CPU features (best effort), ASLR off, odd paths, tmpfs, read-only input, symlinked input, memory ceilings, parallel runs, CPU oversubscription. Reference artifact sha256: b4a6ffdd52a63166e67595b0d7669a2bb7b818e1c65cd007136457809d43d8b3. A pass is the byte-identical artifact. A clean failure under a resource cap is acceptable; a different artifact or a crash is not.

| variant | rc | wall s | RSS MB | result | detail |
|---|---|---|---|---|---|
| baseline | 0 | 0.55 | 113 | reference (first run) |  |
| repeat run 2 | 0 | 0.4 | 113 | identical |  |
| repeat run 3 | 0 | 0.39 | 114 | identical |  |
| repeat run 4 | 0 | 0.25 | 113 | identical |  |
| repeat run 5 | 0 | 0.25 | 113 | identical |  |
| repeat run 6 | 0 | 0.27 | 113 | identical |  |
| taskset 1 core(s) | 0 | 0.35 | 113 | identical |  |
| taskset 2 core(s) | 0 | 0.25 | 113 | identical |  |
| OMP_NUM_THREADS=1 | 0 | 0.26 | 113 | identical |  |
| OMP_NUM_THREADS=2 | 0 | 0.27 | 113 | identical |  |
| OMP_NUM_THREADS=4 | 0 | 0.24 | 113 | identical |  |
| OMP_NUM_THREADS=16 | 0 | 0.25 | 113 | identical |  |
| OMP_NUM_THREADS=64 | 0 | 0.27 | 113 | identical |  |
| LC_ALL=C | 0 | 0.24 | 113 | identical |  |
| LC_ALL=C.UTF-8 | 0 | 0.26 | 113 | identical |  |
| LC_ALL=tr_TR.UTF-8 | 0 | 0.3 | 113 | identical |  |
| LC_ALL=ja_JP.UTF-8 | 0 | 0.25 | 113 | identical |  |
| TZ=UTC | 0 | 0.25 | 114 | identical |  |
| TZ=Asia/Kolkata | 0 | 0.25 | 113 | identical |  |
| TZ=America/Los_Angeles | 0 | 0.27 | 113 | identical |  |
| TZ=Pacific/Chatham | 0 | 0.26 | 113 | identical |  |
| MALLOC_PERTURB_=165 (poison fresh heap memory) | 0 | 0.27 | 116 | identical |  |
| MALLOC_PERTURB_=90 | 0 | 0.29 | 116 | identical |  |
| MALLOC_ARENA_MAX=1 | 0 | 0.27 | 113 | identical |  |
| MALLOC_CHECK_=3 | 0 | 0.25 | 113 | identical |  |
| glibc hwcaps AVX/AVX2/AVX512 disabled (best effort) | 0 | 0.25 | 114 | identical |  |
| LD_BIND_NOW=1 | 0 | 0.26 | 113 | identical |  |
| umask 077 | 0 | 0.25 | 113 | identical |  |
| nice -n 19 | 0 | 0.25 | 113 | identical |  |
| ionice idle class | 0 | 0.26 | 113 | identical |  |
| path with spaces and unicode | 0 | 0.27 | 113 | identical |  |
| run from a different working directory (/) | 0 | 0.24 | 113 | identical |  |
| input on tmpfs (/dev/shm) | 0 | 0.26 | 113 | identical |  |
| read-only input file (chmod 444) | 0 | 0.28 | 113 | identical |  |
| input is a symlink | 0 | 0.25 | 113 | identical |  |
| input mtime set to 1970 | 0 | 0.25 | 113 | identical |  |
| ASLR disabled (setarch -R) | 0 | 0.25 | 113 | identical |  |
| address space capped at 3x input | 1 | 0.0 | 0 | clean failure | [Error] out of memory |
| address space capped at 6x input | 0 | 0.37 | 113 | same artifact |  |
| address space capped at 12x input | 0 | 0.35 | 113 | same artifact |  |
| 4 sorts running at the same time | 0 | 1.97 | 113 | identical | 4/4 identical |
| CPU oversubscribed (4 busy processes) | 0 | 0.7 | 113 | identical |  |

## Crash safety, resource starvation and hostile arguments

### Signals during sort and unsort

32 runs of a 48 MiB job (about 0.81 s) interrupted at random points. 'partial left' means a file with the final name was left behind. That is only a problem if a verifier accepts it.

| phase | signal | runs | incomplete file under final name | complete and correct | partial ACCEPTED | re-run reproduces artifact | stray temp file left |
|---|---|---|---|---|---|---|---|
| sort | SIGKILL | 8 | 8 | 0 | 0 | 8 | not measured |
| sort | SIGTERM | 8 | 8 | 0 | 0 | 8 | not measured |
| sort | SIGINT | 8 | 8 | 0 | 0 | 8 | not measured |
| unsort | SIGKILL | 8 | 0 | 0 | 0 | - | not measured |

24 interrupted runs left an incomplete file under the final name. No verifier accepted one (partial ACCEPTED = 0), but the tool does not write atomically. Documented limitation: if a run is interrupted, delete the output and rerun, and always verify before use.

### Disk-full style truncation (ulimit -f)

| cap | rc | outcome | output left | verify | verify_v2 | truncated artifact accepted |
|---|---|---|---|---|---|---|
| 10% of output size | -25 | stopped by the size limit (SIGXFSZ), as designed | yes | REJECT | REJECT | NO |
| 50% of output size | -25 | stopped by the size limit (SIGXFSZ), as designed | yes | REJECT | REJECT | NO |
| 90% of output size | -25 | stopped by the size limit (SIGXFSZ), as designed | yes | REJECT | REJECT | NO |
| 99% of output size | -25 | stopped by the size limit (SIGXFSZ), as designed | yes | REJECT | REJECT | NO |

### Memory ceilings on the consumers (ulimit -v)

| tool | 64 MB | 128 MB | 256 MB | 512 MB | 1024 MB | 4096 MB |
|---|---|---|---|---|---|---|
| verify | ACCEPT (0.78s) | ACCEPT (0.78s) | ACCEPT (0.8s) | ACCEPT (0.81s) | ACCEPT (0.92s) | ACCEPT (1.18s) |
| verify_v2 | ACCEPT (0.89s) | ACCEPT (0.89s) | ACCEPT (0.89s) | ACCEPT (0.88s) | ACCEPT (1.59s) | ACCEPT (1.0s) |
| unsort | REJECT (0.01s) | ACCEPT (0.39s) | ACCEPT (0.4s) | ACCEPT (0.39s) | ACCEPT (0.59s) | ACCEPT (0.39s) |

### Header bombs under a 2 GiB address-space cap

160 header mutations (huge lengths, all-ones, zero, 2^32, 2^40 at many offsets). Only cases that were not rejected by both tools are listed.

None: every mutation was rejected by both tools without crash, hang or memory blow-up.

### Command-line robustness

| test | rc | outcome | first message line |
|---|---|---|---|
| verify: nonexistent file | 1 | REJECT | === nope.sorted.pcmp === |
| verify: directory | 1 | REJECT | === /content/r2_work/cli === |
| verify: empty argument | 1 | REJECT | === . === |
| verify: no arguments | 2 | REJECT | usage: verify [--info\|--json] file1.pcmp [file2.pcmp ...] |
| verify: unknown flag | 1 | REJECT | [FAIL] x checks=not-run |
| verify: path too long | 1 | REJECT | === xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx |
| verify_v2: missing key args | 2 | REJECT | usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY |
| verify_v2: nonexistent key | 1 | REJECT | Artifact:                    x.sorted.pcmp |
| verify_v2: option injection in id | 1 | REJECT | Artifact:                    x.sorted.pcmp |
| spcmp: no arguments | 1 | REJECT | Usage: |
| spcmp: unknown command | 1 | REJECT | [Error] Unknown command: explode |
| spcmp sort: nonexistent | 1 | REJECT | [Error] cannot read input: nope.bin: No such file or directory |
| spcmp unsort: nonexistent | 1 | REJECT | [Error] Unsort source not found: nope.sorted.pcmp |
| spcmp sort: directory | 1 | REJECT | Input must be a binary .bin file |
| pcmp_sign: no arguments | 2 | REJECT | usage: pcmp_sign [-h] {keygen,sign} ... |
| pcmp_sign sign: nonexistent file | 1 | REJECT | ERROR: artifact is not a regular file: nope.pcmp |

## Two-layer assurance: what each layer catches

Layer 1 (verify) checks the SPCMP structure and ordering proof without any key. Layer 2 (verify_v2) adds signature, key id and exact-byte SHA-256 on top. The point of the grid is that the layers cover different attackers: layer 1 alone is fooled by a well-formed forgery, a signature alone is fooled by a compromised signer, both together are not.

### Scenario grid

| scenario | verify | verify_v2 | authentication | logical check | expected v1 / v2 |  |
|---|---|---|---|---|---|---|
| legit key, intact artifact | ACCEPT | ACCEPT | PASS | PASS | ACCEPT / ACCEPT | ok |
| no signature, intact artifact | ACCEPT | REJECT | FAIL | FAIL | ACCEPT / REJECT | ok |
| attacker key, internally valid artifact of other data | ACCEPT | REJECT | FAIL | FAIL | ACCEPT / REJECT | ok |
| legit key signs a corrupted artifact (compromised signer) | REJECT | REJECT | PASS | FAIL | REJECT / REJECT | ok |
| attacker key signs a corrupted artifact | REJECT | REJECT | FAIL | FAIL | REJECT / REJECT | ok |
| no signature, corrupted artifact | REJECT | REJECT | FAIL | FAIL | REJECT / REJECT | ok |

### A signature on garbage: the compromised-signer case

The artifact is corrupted in seven ways, then validly signed with the legitimate key. A signature-only scheme would accept all of these. verify_v2 must still reject, via the logical layer.

| corruption (then signed) | signed | verify | verify_v2 | authentication | logical check |  |
|---|---|---|---|---|---|---|
| flip one bit mid-file | yes | REJECT | REJECT | PASS | FAIL | ok |
| zero a 4 KiB block | yes | REJECT | REJECT | PASS | FAIL | ok |
| swap two 4 KiB blocks | yes | REJECT | REJECT | PASS | FAIL | ok |
| truncate 4 KiB | yes | REJECT | REJECT | PASS | FAIL | ok |
| append 64 bytes | yes | REJECT | REJECT | PASS | FAIL | ok |
| flip a header bit | yes | REJECT | REJECT | PASS | FAIL | ok |
| overwrite first 1 MiB with noise | yes | REJECT | REJECT | PASS | FAIL | ok |

### Key rotation and key confusion

| scenario | verify_v2 | expected |  |
|---|---|---|---|
| verify with new key and new id | ACCEPT | ACCEPT | ok |
| new-key artifact, old public key + old id | REJECT | REJECT | ok |
| new-key artifact, new public key + OLD id | REJECT | REJECT | ok |
| new-key artifact, OLD public key + new id | REJECT | REJECT | ok |
| old-key artifact still verifies against old key (no revocation in the format) | ACCEPT | ACCEPT | ok |

### Replay, manifest swap, rename, digests

| test | result | note |
|---|---|---|
| replay of an older, validly signed artifact (version A presented when B is current) | verify2=ACCEPT, caught_by_pinned_digest=True | A signature proves who signed and that bytes are unchanged, not that the artifact is the latest. Pin the expected digest or sequence number out of band. |
| artifact A with the genuine manifest of artifact B | verify=ACCEPT, verify2=REJECT |  |
| artifact and manifest copied to a different file name | verify2=REJECT | informational: shows whether the signature binds the file name |
| signed with default digest | sign_rc=0, intact=ACCEPT, after_bit_flip=REJECT |  |
| signed with blake3 digest | sign_rc=0, intact=ACCEPT, after_bit_flip=REJECT |  |

Replay of an older validly signed artifact and a rename are formats-level properties, not defects: the signature proves who signed and that the bytes are unchanged, not that it is the latest or which file name it had. Pin the expected digest or a sequence number out of band if freshness matters. The format has no revocation.

## Fuzzing at scale: 5000 seeded cases

4999 mutated artifact/manifest pairs (513.3 s, 4 workers). Mutation kinds: bit flips, byte sets, zeroed blocks, insertions, deletions, truncation, appends, block swaps, block duplication, splices from a different valid artifact, header edits, manifest edits and both together. Every case is reproducible from seed = 20261267783621 + case number. A case counts against the tool when verify_v2 accepts a mutated pair, or either tool crashes or hangs. verify alone accepting a mutation is expected for edits that keep the structure valid (it has no key).

| mutation | cases | v1 reject | v1 accept | v2 reject | v2 ACCEPT | crash | hang |
|---|---|---|---|---|---|---|---|
| append | 389 | 389 | 0 | 389 | 0 | 0 | 0 |
| bitflip | 364 | 364 | 0 | 364 | 0 | 0 | 0 |
| both | 381 | 380 | 1 | 381 | 0 | 0 | 0 |
| byteset | 366 | 366 | 0 | 366 | 0 | 0 | 0 |
| delete | 394 | 394 | 0 | 394 | 0 | 0 | 0 |
| duplicate | 415 | 415 | 0 | 415 | 0 | 0 | 0 |
| header | 395 | 383 | 12 | 395 | 0 | 0 | 0 |
| insert | 364 | 364 | 0 | 364 | 0 | 0 | 0 |
| manifest_bytes | 375 | 0 | 375 | 374 | 1 | 0 | 0 |
| splice_foreign | 412 | 412 | 0 | 412 | 0 | 0 | 0 |
| swap | 393 | 393 | 0 | 393 | 0 | 0 | 0 |
| truncate | 372 | 372 | 0 | 372 | 0 | 0 | 0 |
| zeroblock | 379 | 379 | 0 | 379 | 0 | 0 | 0 |
| TOTAL | 4999 | 4611 | 388 | 4998 | 1 | 0 | 0 |

1 manifest edits were accepted but parse to the identical JSON value (indentation or other whitespace). The signature covers the parsed payload, not the manifest's raw bytes, so these are formatting-only and are not counted as findings.

No findings.

## Alternatives on the same data: size, speed, bit-exactness, and one flipped bit

64 MiB per dataset, same input to every codec. Libraries present: zstandard, brotli, lz4, blosc2, pyarrow. Times are single-run wall and CPU seconds on this VM (shared cloud hardware: treat small differences as noise). SPCMP rows include sort only for compression ratio; its signing, verification and unsort times are in their own columns. Note the different jobs: the other codecs compress; SPCMP additionally produces a checkable ordering proof, a signature and a verifier that works without decompressing into memory.

### Dataset: company_mix

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 12,165,144 | 5.52x | 3.59 | 0.33 | 191 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 6,123,856 | 10.96x | 28.11 | 0.70 | 91 | yes |  | CRC64 on |
| xz-6 (check off) | 6,123,848 | 10.96x | 28.77 | 0.67 | 95 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 10,172,333 | 6.60x | 0.26 | 0.10 | 643 | yes |  |  |
| zstd-3 +checksum | 10,172,337 | 6.60x | 0.28 | 0.11 | 595 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 6,425,941 | 10.44x | 43.91 | 0.52 | 123 | yes |  | xxh64 content checksum |
| brotli-5 | 7,480,382 | 8.97x | 2.07 | 0.23 | 281 | yes |  | no checksum in format |
| brotli-9 | 6,707,189 | 10.01x | 5.26 | 0.20 | 325 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 18,566,189 | 3.61x | 0.16 | 0.17 | 366 | yes |  |  |
| lz4 frame +checksum | 18,566,193 | 3.61x | 0.18 | 0.13 | 481 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 8,447,435 | 7.94x | 1.04 | 0.09 | 701 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 14,013,423 | 4.79x | 0.09 | 0.06 | 1069 | yes |  | no content checksum |
| parquet snappy (defaults) | 20,829,157 | 3.22x | 0.68 | 0.33 | 194 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 15,298,873 | 4.39x | 1.14 | 0.39 | 165 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 15,304,019 | 4.39x | 1.14 | 0.26 | 242 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,538 | 1.00x | 0.14 | 0.08 | 852 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 18,566,650 | 3.61x | 0.19 | 0.14 | 471 | yes |  | no checksum in format |
| arrow ipc zstd | 11,749,794 | 5.71x | 0.21 | 0.19 | 331 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 19,954,192 | 3.36x | 3.77 | 0.85 | 75 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 16,543,826 | 4.06x | 1.05 | 1.08 | 59 | yes |  | verify 1.05s, verify_v2 1.47s; signed ordering proof |

On company_mix, SPCMP ratio 4.06x ranks 14 of 20; best codec here: xz-6 (check off) at 10.96x.

### Dataset: gaussian_embeddings

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 62,153,132 | 1.08x | 3.47 | 0.43 | 148 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 61,711,376 | 1.09x | 37.93 | 5.22 | 12 | yes |  | CRC64 on |
| xz-6 (check off) | 61,711,368 | 1.09x | 38.60 | 5.78 | 11 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 62,097,353 | 1.08x | 0.42 | 0.12 | 544 | yes |  |  |
| zstd-3 +checksum | 62,097,357 | 1.08x | 0.29 | 0.14 | 452 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 56,355,774 | 1.19x | 42.06 | 0.32 | 197 | yes |  | xxh64 content checksum |
| brotli-5 | 62,026,069 | 1.08x | 1.05 | 0.63 | 102 | yes |  | no checksum in format |
| brotli-9 | 62,027,123 | 1.08x | 6.51 | 0.79 | 81 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 67,112,979 | 1.00x | 0.12 | 0.09 | 725 | yes |  |  |
| lz4 frame +checksum | 67,112,983 | 1.00x | 0.14 | 0.12 | 546 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 57,033,415 | 1.18x | 1.31 | 0.09 | 717 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 62,599,387 | 1.07x | 0.14 | 0.06 | 1156 | yes |  | no content checksum |
| parquet snappy (defaults) | 76,227,789 | 0.88x | 0.83 | 0.22 | 288 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 70,908,289 | 0.95x | 0.97 | 0.28 | 227 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 70,913,511 | 0.95x | 0.97 | 0.30 | 214 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,306 | 1.00x | 0.09 | 0.07 | 897 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 67,113,442 | 1.00x | 0.17 | 0.11 | 561 | yes |  | no checksum in format |
| arrow ipc zstd | 62,021,162 | 1.08x | 0.22 | 0.19 | 336 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 64,280,027 | 1.04x | 6.59 | 1.08 | 59 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 58,867,712 | 1.14x | 1.46 | 0.71 | 91 | yes |  | verify 1.14s, verify_v2 1.38s; signed ordering proof |

On gaussian_embeddings, SPCMP ratio 1.14x ranks 3 of 20; best codec here: zstd-19 +byte-shuffle +checksum at 1.19x.

### Dataset: random_walk_timeseries

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 51,929,527 | 1.29x | 5.19 | 0.52 | 123 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 38,381,672 | 1.75x | 39.42 | 3.98 | 16 | yes |  | CRC64 on |
| xz-6 (check off) | 38,381,664 | 1.75x | 39.74 | 4.15 | 15 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 53,265,887 | 1.26x | 0.61 | 0.19 | 330 | yes |  |  |
| zstd-3 +checksum | 53,265,891 | 1.26x | 0.68 | 0.19 | 330 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 36,682,075 | 1.83x | 21.40 | 0.31 | 209 | yes |  | xxh64 content checksum |
| brotli-5 | 48,871,653 | 1.37x | 4.25 | 0.92 | 69 | yes |  | no checksum in format |
| brotli-9 | 46,695,544 | 1.44x | 84.44 | 0.81 | 79 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 67,112,979 | 1.00x | 0.38 | 0.22 | 291 | yes |  |  |
| lz4 frame +checksum | 67,112,983 | 1.00x | 0.16 | 0.14 | 453 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 37,441,254 | 1.79x | 0.77 | 0.07 | 858 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 40,708,792 | 1.65x | 0.10 | 0.06 | 1053 | yes |  | no content checksum |
| parquet snappy (defaults) | 76,055,304 | 0.88x | 1.10 | 0.38 | 166 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 63,758,564 | 1.05x | 1.52 | 0.50 | 128 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 63,763,760 | 1.05x | 1.07 | 0.30 | 212 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,306 | 1.00x | 0.10 | 0.08 | 852 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 67,113,442 | 1.00x | 0.17 | 0.12 | 528 | yes |  | no checksum in format |
| arrow ipc zstd | 54,804,834 | 1.22x | 0.23 | 0.19 | 332 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 54,709,468 | 1.23x | 4.56 | 0.81 | 79 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 57,410,347 | 1.17x | 1.77 | 0.56 | 115 | yes |  | verify 1.93s, verify_v2 1.59s; signed ordering proof |

On random_walk_timeseries, SPCMP ratio 1.17x ranks 13 of 20; best codec here: zstd-19 +byte-shuffle +checksum at 1.83x.

### Dataset: multilingual_text

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 39,726,311 | 1.69x | 11.65 | 0.55 | 116 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 30,821,064 | 2.18x | 90.31 | 2.97 | 22 | yes |  | CRC64 on |
| xz-6 (check off) | 30,821,056 | 2.18x | 90.25 | 2.96 | 22 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 39,967,601 | 1.68x | 0.87 | 0.17 | 385 | yes |  |  |
| zstd-3 +checksum | 39,967,605 | 1.68x | 0.86 | 0.17 | 375 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 33,861,275 | 1.98x | 61.12 | 0.55 | 116 | yes |  | xxh64 content checksum |
| brotli-5 | 36,991,200 | 1.81x | 5.05 | 0.58 | 111 | yes |  | no checksum in format |
| brotli-9 | 35,883,648 | 1.87x | 42.35 | 0.71 | 90 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 57,076,425 | 1.18x | 0.32 | 0.13 | 482 | yes |  |  |
| lz4 frame +checksum | 57,076,429 | 1.18x | 0.35 | 0.15 | 431 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 36,003,112 | 1.86x | 3.38 | 0.24 | 269 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 49,189,401 | 1.36x | 0.20 | 0.10 | 643 | yes |  | no content checksum |
| parquet snappy (defaults) | 36,914,071 | 1.82x | 0.72 | 0.22 | 293 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 32,916,277 | 2.04x | 0.74 | 0.23 | 273 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 32,921,407 | 2.04x | 0.76 | 0.28 | 226 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,306 | 1.00x | 0.09 | 0.07 | 875 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 57,076,890 | 1.18x | 0.36 | 0.14 | 444 | yes |  | no checksum in format |
| arrow ipc zstd | 43,493,154 | 1.54x | 0.37 | 0.20 | 317 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 34,964,913 | 1.92x | 5.11 | 1.37 | 47 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 29,511,300 | 2.27x | 1.48 | 1.11 | 58 | yes |  | verify 1.04s, verify_v2 1.23s; signed ordering proof |

On multilingual_text, SPCMP ratio 2.27x ranks 1 of 20; best codec here: xz-6 (check off) at 2.18x.

### Dataset: already_sorted

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 19,518,592 | 3.44x | 6.55 | 0.53 | 120 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 8,127,372 | 8.26x | 27.67 | 1.67 | 38 | yes |  | CRC64 on |
| xz-6 (check off) | 8,127,364 | 8.26x | 27.32 | 1.68 | 38 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 30,764,984 | 2.18x | 0.66 | 0.15 | 438 | yes |  |  |
| zstd-3 +checksum | 30,764,988 | 2.18x | 0.68 | 0.16 | 399 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 8,530,706 | 7.87x | 23.72 | 0.37 | 173 | yes |  | xxh64 content checksum |
| brotli-5 | 15,091,829 | 4.45x | 2.43 | 0.53 | 122 | yes |  | no checksum in format |
| brotli-9 | 15,089,597 | 4.45x | 43.00 | 0.90 | 71 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 50,822,709 | 1.32x | 0.38 | 0.17 | 377 | yes |  |  |
| lz4 frame +checksum | 50,822,713 | 1.32x | 0.43 | 0.15 | 418 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 11,639,469 | 5.77x | 0.75 | 0.08 | 811 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 16,534,008 | 4.06x | 0.06 | 0.05 | 1299 | yes |  | no content checksum |
| parquet snappy (defaults) | 66,286,863 | 1.01x | 0.94 | 0.26 | 250 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 44,750,950 | 1.50x | 1.09 | 0.26 | 242 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 44,756,080 | 1.50x | 1.10 | 0.30 | 211 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,306 | 1.00x | 0.09 | 0.07 | 859 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 50,823,170 | 1.32x | 0.28 | 0.16 | 413 | yes |  | no checksum in format |
| arrow ipc zstd | 31,123,322 | 2.16x | 0.36 | 0.22 | 285 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 9,967,596 | 6.73x | 1.80 | 1.00 | 64 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 5,988,717 | 11.21x | 2.66 | 0.77 | 83 | yes |  | verify 1.03s, verify_v2 1.09s; signed ordering proof |

On already_sorted, SPCMP ratio 11.21x ranks 1 of 20; best codec here: xz-6 (check off) at 8.26x.

### Dataset: high_entropy_raw_words

| codec | bytes | ratio | encode s | decode s | decode MiB/s | bit-exact | error | integrity note |
|---|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 67,129,227 | 1.00x | 2.34 | 0.09 | 694 | yes |  | adler32 in stream |
| xz-6 (CRC64) | 67,112,244 | 1.00x | 39.49 | 0.10 | 651 | yes |  | CRC64 on |
| xz-6 (check off) | 67,112,236 | 1.00x | 37.60 | 0.08 | 794 | yes |  | no integrity check |
| zstd-3 (library default, no checksum) | 67,110,410 | 1.00x | 0.11 | 0.05 | 1168 | yes |  |  |
| zstd-3 +checksum | 67,110,414 | 1.00x | 0.12 | 0.05 | 1193 | yes |  | xxh64 content checksum |
| zstd-19 +byte-shuffle +checksum | 67,110,414 | 1.00x | 24.43 | 0.29 | 218 | yes |  | xxh64 content checksum |
| brotli-5 | 67,109,108 | 1.00x | 0.42 | 0.07 | 949 | yes |  | no checksum in format |
| brotli-9 | 67,109,072 | 1.00x | 7.93 | 0.08 | 773 | yes |  | no checksum in format |
| lz4 frame (no checksum) | 67,112,979 | 1.00x | 0.12 | 0.10 | 634 | yes |  |  |
| lz4 frame +checksum | 67,112,983 | 1.00x | 0.14 | 0.12 | 532 | yes |  | xxh32 content checksum |
| blosc2 shuffle+zstd | 67,108,896 | 1.00x | 0.14 | 0.04 | 1437 | yes |  | no content checksum |
| blosc2 shuffle+lz4 | 67,108,896 | 1.00x | 0.07 | 0.05 | 1421 | yes |  | no content checksum |
| parquet snappy (defaults) | 76,229,522 | 0.88x | 0.85 | 0.23 | 280 | yes |  | page CRC off by default |
| parquet zstd (defaults) | 76,012,617 | 0.88x | 0.89 | 0.20 | 313 | yes |  | page CRC off by default |
| parquet zstd +page checksums | 76,017,832 | 0.88x | 0.93 | 0.24 | 263 | yes |  | page CRC written and verified on read |
| arrow ipc uncompressed | 67,109,306 | 1.00x | 0.10 | 0.08 | 822 | yes |  | no checksum in format |
| arrow ipc lz4_frame | 67,113,442 | 1.00x | 0.17 | 0.12 | 553 | yes |  | no checksum in format |
| arrow ipc zstd | 67,110,890 | 1.00x | 0.19 | 0.12 | 535 | yes |  | no checksum in format |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 74,076,377 | 0.91x | 6.92 | 1.06 | 61 | yes |  | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort (+sign, verify, unsort) | 70,205,711 | 0.96x | 1.05 | 0.76 | 85 | yes |  | verify 1.09s, verify_v2 1.40s; signed ordering proof |

On high_entropy_raw_words, SPCMP ratio 0.96x ranks 16 of 20; best codec here: blosc2 shuffle+zstd at 1.00x.

### Cost model (company_mix)

CPU seconds per GiB of raw data for one encode plus one decode (SPCMP: sort + verify_v2 + unsort, user+sys of all threads), priced at an assumed $0.040 per vCPU-hour. The price is a parameter (--vcpu-hour-usd), not a measurement; storage and egress savings from better ratios are not included, and they favour the stronger compressors.

| codec | stored size % of raw | CPU s per GiB | USD per TiB (CPU only) | note |
|---|---|---|---|---|
| blosc2 shuffle+lz4 | 20.9 | 2.47 | 0.0281 | no content checksum |
| arrow ipc uncompressed | 100.0 | 3.33 | 0.0379 | no checksum in format |
| lz4 frame +checksum | 27.7 | 5.07 | 0.0576 | xxh32 content checksum |
| arrow ipc lz4_frame | 27.7 | 5.13 | 0.0584 | no checksum in format |
| lz4 frame (no checksum) | 27.7 | 5.30 | 0.0603 |  |
| zstd-3 (library default, no checksum) | 15.2 | 5.68 | 0.0646 |  |
| zstd-3 +checksum | 15.2 | 6.22 | 0.0707 | xxh64 content checksum |
| arrow ipc zstd | 17.5 | 6.39 | 0.0727 | no checksum in format |
| parquet snappy (defaults) | 31.0 | 17.84 | 0.2030 | page CRC off by default |
| blosc2 shuffle+zstd | 12.6 | 18.04 | 0.2053 | no content checksum |
| parquet zstd +page checksums | 22.8 | 23.28 | 0.2649 | page CRC written and verified on read |
| parquet zstd (defaults) | 22.8 | 23.97 | 0.2727 | page CRC off by default |
| brotli-5 | 11.1 | 35.80 | 0.4073 | no checksum in format |
| zlib-6 (gzip family) | 18.1 | 61.76 | 0.7027 | adler32 in stream |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 29.7 | 73.84 | 0.8402 | functional peer of sort/unsort: sorted data plus the inverse permutation; no ordering proof, no signature |
| SPCMP sort + verify_v2 + unsort | 24.7 | 74.71 | 0.8501 | ordering proof + signature + exact-byte hash |
| brotli-9 | 10.0 | 87.12 | 0.9913 | no checksum in format |
| xz-6 (CRC64) | 9.1 | 456.61 | 5.1952 | CRC64 on |
| xz-6 (check off) | 9.1 | 465.12 | 5.2920 | no integrity check |
| zstd-19 +byte-shuffle +checksum | 9.6 | 702.62 | 7.9942 | xxh64 content checksum |

### One flipped bit anywhere in the artifact

A single random bit flip per trial, same positions method for every format, on a 4 MiB array. detected = decoder raised an error. silent corruption = decoder returned data that differs from the original without complaint. no effect = output identical anyway. For SPCMP the verify_v2 column counts any rejection (exact-byte hash catches harmless bits too, so its detect rate can exceed the other formats' by design); 'accepted and wrong' is the number that matters and must be zero. 'unsort alone' shows the decoder with no verifier at all.

### Corruption: company_mix

| format | trials | detected | silent corruption | no effect | crash | hang | note |
|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| xz-6 (CRC64) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| xz-6 (check off) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| zstd-3 (library default, no checksum) | 100 | 34 (34.0%) | 66 (66.0%) | 0 | 0 | 0 |  |
| zstd-3 +checksum | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| zstd-19 +byte-shuffle +checksum | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| brotli-5 | 100 | 68 (68.0%) | 32 (32.0%) | 0 | 0 | 0 |  |
| brotli-9 | 100 | 57 (57.0%) | 43 (43.0%) | 0 | 0 | 0 |  |
| lz4 frame (no checksum) | 100 | 21 (21.0%) | 78 (78.0%) | 1 | 0 | 0 |  |
| lz4 frame +checksum | 100 | 99 (99.0%) | 0 (0.0%) | 1 | 0 | 0 |  |
| blosc2 shuffle+zstd | 100 | 30 (30.0%) | 70 (70.0%) | 0 | 0 | 0 |  |
| blosc2 shuffle+lz4 | 100 | 23 (23.0%) | 75 (75.0%) | 2 | 0 | 0 |  |
| parquet snappy (defaults) | 100 | 17 (17.0%) | 82 (82.0%) | 1 | 0 | 0 |  |
| parquet zstd (defaults) | 100 | 42 (42.0%) | 58 (58.0%) | 0 | 0 | 0 |  |
| parquet zstd +page checksums | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| arrow ipc uncompressed | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| arrow ipc lz4_frame | 100 | 24 (24.0%) | 76 (76.0%) | 0 | 0 | 0 |  |
| arrow ipc zstd | 100 | 33 (33.0%) | 67 (67.0%) | 0 | 0 | 0 |  |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| SPCMP verify_v2 (signed manifest) | 100 | 100 (100.0%) | 0 accepted and wrong | 0 | - | - | exact-byte hash + signature + logic |
| SPCMP verify (no key) | 100 | 100 (100.0%) | - | - | - | - | structure and ordering proof only |
| SPCMP unsort alone (no verifier) | 100 | 15 (15.0%) | 85 (85.0%) | 0 | - | - | the decoder by itself is not an integrity check |

### Corruption: gaussian_embeddings

| format | trials | detected | silent corruption | no effect | crash | hang | note |
|---|---|---|---|---|---|---|---|
| zlib-6 (gzip family) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| xz-6 (CRC64) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| xz-6 (check off) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| zstd-3 (library default, no checksum) | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| zstd-3 +checksum | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| zstd-19 +byte-shuffle +checksum | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| brotli-5 | 100 | 12 (12.0%) | 88 (88.0%) | 0 | 0 | 0 |  |
| brotli-9 | 100 | 16 (16.0%) | 84 (84.0%) | 0 | 0 | 0 |  |
| lz4 frame (no checksum) | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| lz4 frame +checksum | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| blosc2 shuffle+zstd | 100 | 2 (2.0%) | 98 (98.0%) | 0 | 0 | 0 |  |
| blosc2 shuffle+lz4 | 100 | 3 (3.0%) | 97 (97.0%) | 0 | 0 | 0 |  |
| parquet snappy (defaults) | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| parquet zstd (defaults) | 100 | 2 (2.0%) | 98 (98.0%) | 0 | 0 | 0 |  |
| parquet zstd +page checksums | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| arrow ipc uncompressed | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| arrow ipc lz4_frame | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| arrow ipc zstd | 100 | 0 (0.0%) | 100 (100.0%) | 0 | 0 | 0 |  |
| DIY sort+permutation (numpy, zstd-9 +shuffle +checksum) | 100 | 100 (100.0%) | 0 (0.0%) | 0 | 0 | 0 |  |
| SPCMP verify_v2 (signed manifest) | 100 | 100 (100.0%) | 0 accepted and wrong | 0 | - | - | exact-byte hash + signature + logic |
| SPCMP verify (no key) | 100 | 100 (100.0%) | - | - | - | - | structure and ordering proof only |
| SPCMP unsort alone (no verifier) | 100 | 3 (3.0%) | 97 (97.0%) | 0 | - | - | the decoder by itself is not an integrity check |

## Appendix: settings

```
{
 "size_mb": 64,
 "zoo": "all",
 "fuzz_n": 5000,
 "kill_trials": 8,
 "corrupt_trials": 100,
 "alt_mb": 64,
 "quick": false,
 "extreme": false,
 "big": false
}
```
