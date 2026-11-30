# SPCMP Break-It Report

Generated 2026-11-28 19:55  |  host `Prime`  |  CPU `12th Gen Intel(R) Core(TM) i5-12450HX`  |  cores 12

Binaries: `spcmp` 22a050dbabda957d, `verify` dbaf1b02f2731594, `verify_v2` 1c0c09b1773c5d12, `pcmp_sign` 56ac91f7bb300203

## Verdict

**FAIL 0** | WARN 0 | PASS 256 | INFO 32 | SKIP 2

| Suite | PASS | FAIL | WARN | INFO/SKIP |
|---|---|---|---|---|
| asan | 0 | 0 | 0 | 2 |
| atomic | 13 | 0 | 0 | 4 |
| dumbuser | 76 | 0 | 0 | 1 |
| format1 | 33 | 0 | 0 | 2 |
| hostile | 65 | 0 | 0 | 4 |
| objections | 7 | 0 | 0 | 16 |
| speed | 52 | 0 | 0 | 4 |
| toctou | 10 | 0 | 0 | 1 |

## Failures (fix these first)

None.


## Bit-flip tamper test

| Campaign | flips | L1 rejected | L1 accepted (identical) | L1 accepted (DIFFERENT) | L2 accepted | crashes |
|---|---|---|---|---|---|---|
| H3a (3451 B) | 4,000 | 3,977 (99.42%) | 23 | 0 | 0 | 0 |
| H3b (350929 B) | 800 | 800 (100.00%) | 0 | 0 | 0 | 0 |

## Objection ledger: 'I already have X'

| Objection | Evidence | Verdict |
|---|---|---|
| Objection: 'my compressor already compresses at Y' (ratio, same data, same machi | SPCMP smallest in 2/10 datasets; also includes the unsort record + Merkle commitment the others lack | **LOSS** |
| Random bit flips: silent corruption (accepted AND decoded to different data) per | {'gzip(crc32)': 0, 'bz2(crc32)': 0, 'xz(sha256)': 0, 'zstd -C(xxh64)': 0, 'raw + sha256 sidecar': 0, 'SPCMP Layer 1 (verify)': 0, 'SPCMP Layer 2 (verify_v2)': 0} | **PARITY** |
| Full verify pipeline, 10,000,000 floats: sig + digest + decode + content hash vs | DIY (openssl+sha256+zstd -d+hash) 0.167s vs verify_v2 0.066s -> 2.52x; DIY files 36,978,168 B vs .pcmp 35,113,938 B | **WIN** |
| Reference: zlib.decompress() of a 512MiB-zeros bomb (default API, no limit) | input 521,832 B -> peak RSS 1034.5 MB (a streaming/limited decoder avoids this; SPCMP rejects the equivalent hostile header, see hostile:H1) | **REFERENCE** |

**Compression ratio (higher = smaller output), same data:**

| dataset | raw | spcmp | gzip-9 | bz2-9 | xz-9e | shuffle+xz-9e | zstd-19 | shuffle+zstd-19 | best other | SPCMP wins |
|---|---|---|---|---|---|---|---|---|---|---|
| uniform | 1.0 | 1.236 | 1.118 | 1.122 | 1.153 | 1.251 | 1.122 | 1.254 | shuffle+zstd-19 | False |
| normal | 1.0 | 1.143 | 1.08 | 1.053 | 1.085 | 1.188 | 1.081 | 1.185 | shuffle+xz-9e | False |
| sorted_asc | 1.0 | 5.391 | 2.605 | 1.377 | 3.749 | 4.604 | 2.952 | 3.968 | shuffle+xz-9e | True |
| dup_heavy | 1.0 | 5.805 | 5.502 | 7.216 | 7.239 | 2.297 | 6.428 | 2.301 | xz-9e | False |
| few_unique | 1.0 | 8.626 | 8.999 | 10.983 | 11.879 | 7.57 | 10.993 | 7.421 | xz-9e | False |
| sawtooth | 1.0 | 1786.512 | 160.591 | 160.0 | 3012.048 | 3058.104 | 1993.024 | 3857.281 | shuffle+zstd-19 | False |
| clustered | 1.0 | 2.303 | 1.95 | 2.214 | 2.171 | 1.769 | 2.035 | 1.755 | bz2-9 | True |
| wide_exp | 1.0 | 0.955 | 1.0 | 0.997 | 1.0 | 1.0 | 1.0 | 1.0 | zstd-19 | False |
| model_weights | 1.0 | 1.142 | 1.078 | 1.054 | 1.085 | 1.187 | 1.079 | 1.182 | shuffle+xz-9e | False |
| sensor | 1.0 | 1.195 | 1.089 | 1.104 | 1.365 | 1.532 | 1.093 | 1.497 | shuffle+xz-9e | False |

**Random single-bit flips, what each format does:**

| format | flips | rejected | accepted (identical data) | SILENT CORRUPTION | size |
|---|---|---|---|---|---|
| gzip(crc32) | 2000 | 2000 | 0 | 0 | 74,123 |
| bz2(crc32) | 2000 | 2000 | 0 | 0 | 77,367 |
| xz(sha256) | 2000 | 2000 | 0 | 0 | 74,224 |
| zstd -C(xxh64) | 2000 | 2000 | 0 | 0 | 74,032 |
| raw + sha256 sidecar | 2000 | 2000 | 0 | 0 | 80,000 |
| SPCMP Layer 1 (verify) | 2000 | 2000 | 0 | 0 | 70,475 |
| SPCMP Layer 2 (verify_v2) | 2000 | 2000 | 0 | 0 | 70,475 |

Honesty notes: O1 losses are real losses; do not publish a win you did not measure. A signature (Layer 2) is parity with openssl+sha256; the differentiators are canonical form, order commitment, fail-closed hostile-input limits, and one-command verification.


## All checks

| suite | id | status | title | detail |
|---|---|---|---|---|
| asan | ASAN0 | SKIP | Sanitizer build tests | no --asan-bindir given. Build sanitizer binaries from your sources, e.g.:   gcc/g++ -O1 -g -fno-omit-frame-pointer -fsan |
| asan | TIME | INFO | asan wall time | 0.0s, 1 checks |
| atomic | A1 | PASS | Sign succeeds, manifest written | Private-key passphrase: Signed artifact: /home/swapnopam/spcmp_test/harness_work/main/atomic/a.sorted.pcmp SHA-256: 9697 |
| atomic | A2 | PASS | Second sign WITHOUT --force must refuse and leave manifest untouched | rc=1 untouched=True Private-key passphrase: ERROR: manifest already exists (use --force to replace): /home/swapnopam/spc |
| atomic | A3 | PASS | --force overwrite works and result verifies | sign rc=0 verify rc=0 |
| atomic | A4_overwrite | PASS | Kill pcmp_sign mid-run (overwrite, 300 kills: SIGINT/SIGTERM/SIGKILL) | {'old_intact': 300} |
| atomic | A4_fresh | PASS | Kill pcmp_sign mid-run (fresh, 300 kills: SIGINT/SIGTERM/SIGKILL) | {'no_manifest': 195, 'old_intact': 105} |
| atomic | A5 | PASS | 8 concurrent signers with --force: final manifest complete and verifie | rcs=[0, 0, 0, 0, 0, 0, 0, 0] verify rc=0 json_ok=True debris=[] |
| atomic | A6 | PASS | --output pointing at the artifact itself must not clobber it | (extra,rc,intact)=[((), 1, True), (('--force',), 1, True)] |
| atomic | A7 | PASS | --output is a symlink to another file, no --force: must refuse | rc=1 victim_intact=True Private-key passphrase: ERROR: manifest already exists (use --force to replace): /home/swapnopam |
| atomic | A7b | INFO | --output symlink WITH --force: does it clobber the symlink target? | rc=0 victim_clobbered=False link_still_symlink=False |
| atomic | A8a | INFO | --output into nonexistent directory: clean error or intentional mkdir  | created parent directory and wrote manifest (fine if intentional) |
| atomic | A8b | PASS | Read-only output directory: clean error | rc=1 Private-key passphrase: ERROR: [Errno 13] Permission denied: '/home/swapnopam/spcmp_test/harness_wor |
| atomic | A8c | PASS | Sign nonexistent file | rc=1 ERROR: artifact is not a regular file: /home/swapnopam/spcmp_test/harness_work/main/atomic/nonexiste |
| atomic | A8d | INFO | Sign a non-.pcmp garbage file (policy check) | rc=0 signer signs ANY bytes (by design? verify must still reject) |
| atomic | A8e | PASS | Sign with no TTY for the passphrase: must not hang or crash | rc=1 Private-key passphrase: ERROR: could not read passphrase |
| atomic | A8f | PASS | Wrong private-key passphrase must be rejected | rc=1 Private-key passphrase: ERROR: could not load private key (wrong passphrase or invalid file) |
| atomic | A99 | PASS | Final manifest still verifies | Artifact: /home/swapnopam/spcmp_test/harness_work/main/atomic/a.sorted.pcmp Artifact authentication: PASS Signature: PAS |
| atomic | TIME | INFO | atomic wall time | 83.6s, 16 checks |
| dumbuser | D1 | PASS | ./verify (no arguments) | rc=2 usage: verify [--info/--json] file1.pcmp [file2.pcmp ...] |
| dumbuser | D2 | PASS | ./verify nonexistent.pcmp | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/nonexistent.pcmp checks=not-run Error: [Errno 2] No s |
| dumbuser | D3 | PASS | ./verify directory/ | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/adir checks=not-run Error: [Errno 21] Is a directory: |
| dumbuser | D3b | PASS | ./verify dir.pcmp/ (directory with .pcmp name) | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/adir.pcmp checks=not-run Error: [Errno 21] Is a direc |
| dumbuser | D4 | PASS | ./verify --json notpcmp.bin | rc=1 { "file": "/home/swapnopam/spcmp_test/harness_work/main/dumb/notpcmp.bin", "valid": false, "error": "invalid m |
| dumbuser | D4b | PASS | ./verify --json notpcmp.json | rc=1 { "file": "/home/swapnopam/spcmp_test/harness_work/main/dumb/notpcmp.json", "valid": false, "error": "truncate |
| dumbuser | D4c | PASS | ./verify --info text file named .pcmp | rc=1 === /home/swapnopam/spcmp_test/harness_work/main/dumb/text.pcmp === file : /home/swapnopam/spcmp_test/harness_ |
| dumbuser | D5 | PASS | ./verify empty file | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/empty.pcmp checks=not-run Error: truncated header |
| dumbuser | D6 | PASS | ./verify 3-byte file | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/three.pcmp checks=not-run Error: truncated header |
| dumbuser | D7 | PASS | ./verify 1MB random garbage | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/garbage.pcmp n=10851721358603711645 checks=not-run Er |
| dumbuser | D8 | PASS | ./verify /dev/null | rc=1 [FAIL] /dev/null checks=not-run Error: [Errno 22] Invalid argument: '/dev/null' |
| dumbuser | D9 | PASS | ./verify /dev/zero (must not hang/OOM) | rc=1 [FAIL] /dev/zero checks=not-run Error: [Errno 22] Invalid argument: '/dev/zero' |
| dumbuser | D10 | PASS | ./verify FIFO with no writer (must not hang) | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/fifo.pcmp checks=not-run Error: [Errno 22] Invalid ar |
| dumbuser | D11 | PASS | ./verify unreadable file | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/unreadable.pcmp checks=not-run Error: [Errno 13] Perm |
| dumbuser | D12 | PASS | ./verify 5000-char path | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/dumb/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx |
| dumbuser | D13 | PASS | ./verify unknown flag --bogus | rc=1 [OK] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp n=5000 proof=v3 ordering=ok permutatio |
| dumbuser | D14 | PASS | ./verify --help | rc=1 [FAIL] --help checks=not-run Error: [Errno 2] No such file or directory: '--help' |
| dumbuser | D15 | PASS | ./verify valid file with spaces/unicode in name | rc=0 [OK] /home/swapnopam/spcmp_test/harness_work/main/dumb/sp ace ünï.sorted.pcmp n=5000 proof=v3 ordering=ok perm |
| dumbuser | D16 | PASS | ./verify two files at once | rc=1 [OK] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp n=5000 proof=v3 ordering=ok permutatio |
| dumbuser | D17 | PASS | ./verify '' (empty-string arg) | rc=1 [FAIL] . checks=not-run Error: [Errno 21] Is a directory: '.' |
| dumbuser | D18 | PASS | ./verify --json --info both flags | rc=0 { "file": "/home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp", "valid": true, "error": null,  |
| dumbuser | E1 | PASS | ./verify_v2 (no arguments) | rc=2 usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY [--expected-key-id EXPECTED_KEY_ID] [--jso |
| dumbuser | E2 | PASS | ./verify_v2 file only (no --public-key) | rc=2 usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY [--expected-key-id EXPECTED_KEY_ID] [--jso |
| dumbuser | E3 | PASS | ./verify_v2 nonexistent artifact | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/dumb/nope.pcmp Artifact authentication: FAIL SPCMP logic |
| dumbuser | E4 | PASS | ./verify_v2 nonexistent public key | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp Artifact authentication: FAIL SPCM |
| dumbuser | E5 | PASS | ./verify_v2 garbage public key | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp Artifact authentication: FAIL SPCM |
| dumbuser | E6 | PASS | ./verify_v2 --json on non-pcmp | rc=1 { "artifact": "/home/swapnopam/spcmp_test/harness_work/main/dumb/notpcmp.bin", "valid": false, "artifact_authe |
| dumbuser | E7 | PASS | ./verify_v2 --manifest with no value | rc=2 usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY [--expected-key-id EXPECTED_KEY_ID] [--jso |
| dumbuser | E8 | PASS | ./verify_v2 --digest bogus | rc=2 usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY [--expected-key-id EXPECTED_KEY_ID] [--jso |
| dumbuser | E9 | PASS | ./verify_v2 directory | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/dumb/adir Artifact authentication: FAIL SPCMP logical ch |
| dumbuser | E10 | PASS | ./verify_v2 --expected-key-id with no value | rc=2 usage: verify_v2 [-h] [--manifest MANIFEST] --public-key PUBLIC_KEY [--expected-key-id EXPECTED_KEY_ID] [--jso |
| dumbuser | E11 | PASS | ./verify_v2 valid (control: must accept) | rc=0 [ACCEPT] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp Artifact authentication: PASS SPCM |
| dumbuser | S1 | PASS | ./pcmp_sign (no arguments) | rc=2 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | S2 | PASS | ./pcmp_sign bogus subcommand | rc=2 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | S3 | PASS | ./pcmp_sign sign (missing args) | rc=2 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | S4 | PASS | ./pcmp_sign keygen (missing args) | rc=2 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | S5 | PASS | ./pcmp_sign keygen onto an existing key without --force | rc=1 ERROR: refusing to overwrite an existing key file |
| dumbuser | S6 | PASS | ./pcmp_sign sign --digest md5 | rc=2 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | S7 | PASS | ./pcmp_sign sign --key-id '' (empty) | rc=1 ERROR: --key-id must be non-empty |
| dumbuser | S8 | PASS | ./pcmp_sign sign with absurd 100KB key-id | rc=0 Private-key passphrase: Signed artifact: /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp SH / cr |
| dumbuser | S9 | PASS | ./pcmp_sign sign --private-key = public key file | rc=1 Private-key passphrase: ERROR: could not load private key (wrong passphrase or invalid file) |
| dumbuser | S10 | PASS | ./pcmp_sign --help | rc=0 usage: pcmp_sign [-h] {keygen,sign} ... keygen --private-key PATH --public-key PATH sign ARTIFACT --private-ke |
| dumbuser | P1 | PASS | ./spcmp (no arguments) | rc=1 Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbose] /home/swapnopam/spcmp_test/spc |
| dumbuser | P2 | PASS | ./spcmp --help | rc=1 Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbose] /home/swapnopam/spcmp_test/spc |
| dumbuser | P3 | PASS | ./spcmp sort (no file) | rc=1 Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbose] /home/swapnopam/spcmp_test/spc |
| dumbuser | P4 | PASS | ./spcmp sort nonexistent.bin | rc=1 [Error] cannot read input: /home/swapnopam/spcmp_test/harness_work/main/dumb/nonexistent.bin: No such file or  |
| dumbuser | P5 | PASS | ./spcmp sort directory | rc=1 Input must be a binary .bin file |
| dumbuser | P6 | PASS | ./spcmp sort empty file | rc=1 [Error] input file is empty: /home/swapnopam/spcmp_test/harness_work/main/dumb/empty.bin |
| dumbuser | P7 | PASS | ./spcmp sort file not multiple of 4 bytes | rc=1 PCMP input size not divisible by 4 bytes |
| dumbuser | P8 | PASS | ./spcmp sort --runs 0 | rc=0 [SORT] Completed: file created: nan.sorted.pcmp / created files: ['nan.sorted.pcmp'] |
| dumbuser | P9 | PASS | ./spcmp sort --runs -1 | rc=0 [SORT] Completed: file created: nan.sorted.pcmp |
| dumbuser | P10 | PASS | ./spcmp sort --runs abc | rc=0 [SORT] Completed: file created: nan.sorted.pcmp |
| dumbuser | P11 | PASS | ./spcmp sort --runs 99999999999999999999 | rc=0 [SORT] Completed: file created: nan.sorted.pcmp |
| dumbuser | P12 | PASS | ./spcmp sort tiny file with NaN/Inf/-0 | rc=0 [SORT] Completed: file created: nan.sorted.pcmp |
| dumbuser | P13 | PASS | ./spcmp unsort (no stem) | rc=1 Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbose] /home/swapnopam/spcmp_test/spc |
| dumbuser | P14 | PASS | ./spcmp unsort nonexistent stem | rc=1 [Error] Unsort source not found: nonexistent.sorted.pcmp |
| dumbuser | P15 | PASS | ./spcmp unsort given full filename instead of stem | rc=1 [Error] Unsort source not found: good.sorted.sorted.pcmp |
| dumbuser | P16 | PASS | ./spcmp unsort garbage .sorted.pcmp | rc=1 [UNSORT] failed to read PCMP: ./garbage.sorted.pcmp |
| dumbuser | P17 | PASS | ./spcmp bogus subcommand | rc=1 [Error] Unknown command: explode Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbos |
| dumbuser | P18 | PASS | ./spcmp sort --bogus | rc=1 [Error] Unknown argument: --bogus Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbo |
| dumbuser | N1 | PASS | ./spcmp sort with SAMA_THREADS=0 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N2 | PASS | ./spcmp sort with SAMA_THREADS=-1 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N3 | PASS | ./spcmp sort with SAMA_THREADS=abc | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N4 | PASS | ./spcmp sort with SAMA_THREADS=100000 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N5 | PASS | ./spcmp sort with SAMA_SLICE_MAX=0 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N6 | PASS | ./spcmp sort with SAMA_SLICE_MAX=abc | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N7 | PASS | ./spcmp sort with SAMA_SLICE_MAX=1 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | N8 | PASS | ./spcmp sort with SAMA_SLICE_MAX=99999999999999999999 | rc=0 [SORT] Completed: file created: good.sorted.pcmp |
| dumbuser | S4b | PASS | ./pcmp_sign keygen with no tty (stdin at EOF): must not mint a key | rc=1 key_created=False Choose a passphrase for the private key: ERROR: could not read passphrase |
| dumbuser | CLI1 | PASS | sort prints '[SORT] Completed: file created: <stem>.sorted.pcmp' and f | [SORT] Completed: file created: cli.sorted.pcmp |
| dumbuser | CLI2 | PASS | sort without --verbose prints no 'Best Time' line | [SORT] Completed: file created: cli.sorted.pcmp |
| dumbuser | CLI3 | PASS | sort --verbose prints '[SORT] Best Time' | [SORT] slice 1/1: 2000 floats [SORT] Best Time: 0.000048 s [SORT] collect=0.0000 partition=0.0000 bucket=0.0000 encode=0 |
| dumbuser | CLI4 | PASS | unsort prints '[UNSORT] Completed: file created: <stem>.unsorted.bin'  | [UNSORT] Completed: file created: cli.unsorted.bin |
| dumbuser | CLI5 | PASS | usage text says 'bit-for-bit' and documents --runs default 1 | Usage: /home/swapnopam/spcmp_test/spcmp sort <input.bin> [--runs N] [--verbose] /home/swapnopam/spcmp_test/spcmp unsort  |
| dumbuser | CLI6 | PASS | nonexistent / directory / empty file each exit 1 with a distinct messa | rcs=[1, 1, 1, 1] msgs=['[Error] cannot read input: /home/swapnopam/spcmp_test/harnes', 'Input must be a binary .bin file |
| dumbuser | D99 | PASS | Control: good file still verifies after abuse | [OK] /home/swapnopam/spcmp_test/harness_work/main/dumb/good.sorted.pcmp n=5000 proof=v3 ordering=ok permutation=ok canon |
| dumbuser | TIME | INFO | dumbuser wall time | 2.5s, 76 checks |
| format1 | F0 | PASS | SAMA_FORMAT=1 produces a PCMP v1 file (header byte4==1, order byte5==1 | rc=0 magic=True version=1 order=1 |
| format1 | F0b | PASS | Control: without SAMA_FORMAT the same input yields v3 | version=3 |
| format1 | F1['1'] | PASS | SAMA_FORMAT='1' -> version 1 expected | rc=0 version=1  |
| format1 | F1['01'] | PASS | SAMA_FORMAT='01' -> version 1 expected | rc=0 version=1  |
| format1 | F1['1abc'] | PASS | SAMA_FORMAT='1abc' -> version 1 expected | rc=0 version=1  |
| format1 | F1[' 1'] | PASS | SAMA_FORMAT=' 1' -> version 1 expected | rc=0 version=1  |
| format1 | F1['0'] | PASS | SAMA_FORMAT='0' -> version 3 expected | rc=0 version=3  |
| format1 | F1['3'] | PASS | SAMA_FORMAT='3' -> version 3 expected | rc=0 version=3  |
| format1 | F1['2'] | PASS | SAMA_FORMAT='2' -> version 3 expected | rc=0 version=3  |
| format1 | F1['abc'] | PASS | SAMA_FORMAT='abc' -> version 3 expected | rc=0 version=3  |
| format1 | F1[''] | PASS | SAMA_FORMAT='' -> version 3 expected | rc=0 version=3  |
| format1 | F1['-1'] | PASS | SAMA_FORMAT='-1' -> version 3 expected | rc=0 version=3  |
| format1 | F1['99999999'] | PASS | SAMA_FORMAT='999999999999' -> version 3 expected | rc=0 version=3  |
| format1 | F2 | PASS | Unsliced v1 round trip, 14 kinds x SAMA_ORDER 1,2 | 28 ok; failures: [] |
| format1 | F3 | PASS | v1 canonical round trip (signed_zero_mix, nan_payloads, inf_mix) | [] |
| format1 | F4 | PASS | v1 + forced slicing vs unsliced: round trip, verify, identical commitm | 0 failures: []; chunk-boundary coverage over sliced runs: {'aligned': 12, 'mid': 180, 'inside': 26} |
| format1 | F4c | PASS | Slicing hit each chunk-boundary situation (aligned / mid-chunk / slice | chunk-boundary coverage over sliced runs: {'aligned': 12, 'mid': 180, 'inside': 26}; never exercised: none (planner slic |
| format1 | F5 | PASS | v1 with SAMA_SLICE_MAX=4096 (many tiny slices, n=50,000), 5 kinds x 2  | slice counts seen [5, 13, 16]; failures: [] |
| format1 | F6 | PASS | v1: SAMA_SLICE_MAX floor/garbage handling (<4096 or non-numeric ignore | (value, slices, roundtrip_ok): [('0', 1, True), ('1', 1, True), ('100', 1, True), ('4095', 1, True), ('abc', 1, True), ( |
| format1 | F7 | PASS | v1 sliced determinism (SAMA_SLICE_MAX=1179011): commitment across thre | distinct footers=1 slice counts=[3] |
| format1 | F7b | PASS | v1 sliced: whole-file bytes across thread counts + repeats | distinct file hashes=1 (commitment equal, so differences are zstd framing only) |
| format1 | F8 | PASS | v1 canonical form: +0/-0 and NaN-payload variants give the same commit | {'zero/unsliced': (True, 1), 'zero/sliced': (True, 9), 'nan/unsliced': (True, 1), 'nan/sliced': (True, 9)} |
| format1 | F9 | PASS | Cross-format: v1 (sliced) and v3 decode to identical bytes | [] |
| format1 | F10 | PASS | v1 edge sizes (1..12289) x order x {unsliced, SAMA_SLICE_MAX=4096} | [] |
| format1 | F11 | PASS | v1 knobs (SAMA_ZL_KEYS / SAMA_ZL_PERM / SAMA_ORDER) incl. garbage, wit | [] |
| format1 | F12 | PASS | v1 sliced: --runs 3 vs --runs 1 produce the same commitment and decode | np=5/5 footer_equal=True |
| format1 | F13 | PASS | verify_v2 accepts a signed, sliced v1 file | rc=0 [ACCEPT] /home/swapnopam/spcmp_test/harness_work/main/format1/f13.sorted.pcmp Artifact authentication: PASS SPCMP l |
| format1 | F13b | PASS | verify_v2 rejects bit flips in a signed v1 file (header, body, footer) | accepted/crashed at [] |
| format1 | F14a | PASS | v1 sliced bit-flip campaign (1692 flips of 92,780 B file) | {'rejected': 1691, 'accepted_identical': 1} slow(>3s) bit positions: [(102, 5.5, 'rejected'), (105, 5.5, 'rejected')] |
| format1 | F14b | PASS | v1 sliced truncation sweep (334 cut points): every truncation must be  | {'rejected': 334} |
| format1 | F14c | PASS | v1 sliced file with trailing garbage | {'rejected': 4} |
| format1 | F14d | PASS | v1 header attack (count / length fields -> 2^32+, 2^64-1, 0): fail clo | [] |
| format1 | F15 | PASS | unsort --verify on v1: pristine ok; corrupted file must not silently d | pristine rc=0 exact=True; corrupted rc=1 silent_wrong_output=False FAIL: invalid perm at i=21668 p=110499 |
| format1 | F16 | SKIP | SAMA_FORMAT=1 + slicing under sanitizers | no --asan-bindir given |
| format1 | TIME | INFO | format1 wall time | 53.8s, 34 checks |
| hostile | H0 | PASS | Pristine file accepted by verify (control) | === /home/swapnopam/spcmp_test/harness_work/main/hostile/a.sorted.pcmp === file : /home/swapnopam/spcmp_test/harness_wor |
| hostile | H0b | PASS | Pristine file accepted by verify_v2 (control) | Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/a.sorted.pcmp Artifact authentication: PASS Signature: PA |
| hostile | H1 | PASS | Header attack: 4-billion element count must fail closed, bounded RSS | 7 patched headers; crashes=0 accepted=0 rss>limit=0 unsort_crash=0 unsort_rss>limit=0; 'too large'-style msg 7/7; maxRSS |
| hostile | H1b | PASS | Validly signed hostile header: verify_v2 must reject at logical layer | layer=L1 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/evil_hdr.sorted.pcmp Artifact authent |
| hostile | H1c | PASS | Header sweep: 0xFF over every offset/width in first bytes | 384 runs; crashes=0 accepted-with-wrong-content=0 rss>limit=0 accepted-identical=11; maxRSS=3.0MB |
| hostile | H2a | PASS | Truncated file: last 10 bytes chopped must reject cleanly | rc=1 [FAIL] /home/swapnopam/spcmp_test/harness_work/main/tmp/124796881195328/p.sorted.pcmp n=250000 checks=not-run Error |
| hostile | H2b | PASS | Truncation sweep (1..all bytes removed) | 15 cuts; crashes=0 accepted-wrong=0 accepted-identical=0 |
| hostile | H2c | PASS | Trailing garbage appended | 0/3 accepted (decode: []) |
| hostile | H3a | PASS | Bit-flip campaign (1,000 elements, sampled): 4000 flips of a 3451-byte | L1 rejected=3977 L1 accepted-identical=23 L1 accepted-DIFFERENT=0 L2(v2) accepted=0 crashes=0 v2 reject layer={'L2': 400 |
| hostile | H3b | PASS | Bit-flip campaign (100,000 elements, sampled): 800 flips of a 350929-b | L1 rejected=800 L1 accepted-identical=0 L1 accepted-DIFFERENT=0 L2(v2) accepted=0 crashes=0 v2 reject layer={'L2': 800} |
| hostile | M0 | PASS | Pristine manifest accepted (control) | Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentication: PASS Signature |
| hostile | M0b | INFO | Manifest keys discovered | ['payload', 'signature'] |
| hostile | M1a | PASS | Corrupt base64 signature (illegal chars) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1b | PASS | Signature truncated to half | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1c | PASS | Signature: one char flipped (valid base64) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1d | PASS | Signature empty string | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1e | PASS | Signature wrong JSON type (int) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1f | PASS | Signature 1MB of 'A' | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M1g | PASS | Signature = null | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M2.signature.same | PASS | Duplicate key "signature" (identical value, first) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M2.signature.conf | PASS | Duplicate key "signature" (conflicting value, first) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M2.signature.end | PASS | Duplicate key "signature" (conflicting value, last) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M2.signature.esc | PASS | Duplicate key "signature" via \u escape (parser must unescape) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M3.payload | PASS | Missing key "payload" | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.payload.null | PASS | Key "payload" wrong type (null) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.payload.int | PASS | Key "payload" wrong type (int) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.payload.list | PASS | Key "payload" wrong type (list) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.payload.obj | PASS | Key "payload" wrong type (obj) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M3.signature | PASS | Missing key "signature" | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.signature.null | PASS | Key "signature" wrong type (null) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.signature.int | PASS | Key "signature" wrong type (int) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.signature.list | PASS | Key "signature" wrong type (list) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M4.signature.obj | PASS | Key "signature" wrong type (obj) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | M5.signature | PASS | Value of "signature" altered (1 char) | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S1 | PASS | Empty manifest | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S2 | PASS | {} manifest | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S3 | PASS | [] manifest | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S4 | PASS | null manifest | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S5 | PASS | Not JSON | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S6 | PASS | Valid JSON + trailing garbage | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S7 | PASS | Valid JSON + NUL byte | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S8 | PASS | UTF-8 BOM prefix | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S9 | PASS | Trailing comma | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S10 | PASS | NaN literal value | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S11 | PASS | 100k-deep nested arrays | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S12 | PASS | 100k-deep nested objects | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S13 | PASS | 20MB whitespace padding | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S14 | PASS | 20MB string value | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S15 | PASS | Invalid UTF-8 bytes | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S16 | PASS | Lone surrogate escape | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | S17 | PASS | Giant number literal | layer=L2 rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X0 | INFO | Cross-checks follow |  |
| hostile | X1 | PASS | Wrong public key | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X2 | PASS | Wrong --expected-key-id | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X3 | PASS | Manifest of a different file | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X4 | PASS | Valid manifest, swapped artifact (other valid .pcmp) | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/o.sorted.pcmp Artifact authentica |
| hostile | X5 | PASS | Missing manifest file | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X6 | PASS | Private key supplied as public key (no tty) | rc=1 Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentica |
| hostile | X6b | PASS | Private key supplied as public key ON A TTY: must reject, never prompt | rc=1 timeout=False prompted=False :: [REJECT] /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Art |
| hostile | X7 | PASS | Digest algo confusion: sha256 manifest verified with --digest blake3 | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authenticat |
| hostile | X8 | PASS | blake3 manifest verified with --digest sha256 | rc=1 [REJECT] /home/swapnopam/spcmp_test/harness_work/main/hostile/man/b.sorted.pcmp Artifact authenticat |
| hostile | X9 | PASS | blake3 manifest verified with --digest auto (control) | [ACCEPT] /home/swapnopam/spcmp_test/harness_work/main/hostile/man/b.sorted.pcmp Artifact authentication: PASS SPCMP logi |
| hostile | X10 | PASS | blake3 manifest verified with --digest blake3 (control) | [ACCEPT] /home/swapnopam/spcmp_test/harness_work/main/hostile/man/b.sorted.pcmp Artifact authentication: PASS SPCMP logi |
| hostile | X11 | INFO | Replay of older validly-signed file | documented: verifier is stateless; release tracking belongs to the pipeline |
| hostile | M99 | PASS | Pristine manifest still accepted after all attacks | Artifact: /home/swapnopam/spcmp_test/harness_work/main/hostile/man/a.sorted.pcmp Artifact authentication: PASS Signature |
| hostile | H5 | PASS | Mutation fuzz: 2500 mutated files vs verify | crashes/timeouts/sanitizer=0 accepted-with-wrong-content=0 rss>limit=0 accepted-identical=48 maxRSS=3.0MB; crashers save |
| hostile | H5b | PASS | Mutation fuzz: 500 files vs spcmp unsort --verify | crashes/timeouts/sanitizer=0 rss>limit=0 |
| hostile | H99 | PASS | Pristine file still accepted after all attacks | === /home/swapnopam/spcmp_test/harness_work/main/hostile/a.sorted.pcmp === file : /home/swapnopam/spcmp_test/harness_wor |
| hostile | TIME | INFO | hostile wall time | 47.8s, 68 checks |
| objections | O1.uniform | INFO | Compression ratio uniform n=1,000,000 | spcmp 1.24x vs best other shuffle+zstd-19 1.25x -> LOSS |
| objections | O1.normal | INFO | Compression ratio normal n=1,000,000 | spcmp 1.14x vs best other shuffle+xz-9e 1.19x -> LOSS |
| objections | O1.sorted_asc | INFO | Compression ratio sorted_asc n=1,000,000 | spcmp 5.39x vs best other shuffle+xz-9e 4.60x -> WIN |
| objections | O1.dup_heavy | INFO | Compression ratio dup_heavy n=1,000,000 | spcmp 5.81x vs best other xz-9e 7.24x -> LOSS |
| objections | O1.few_unique | INFO | Compression ratio few_unique n=1,000,000 | spcmp 8.63x vs best other xz-9e 11.88x -> LOSS |
| objections | O1.sawtooth | INFO | Compression ratio sawtooth n=1,000,000 | spcmp 1786.51x vs best other shuffle+zstd-19 3857.28x -> LOSS |
| objections | O1.clustered | INFO | Compression ratio clustered n=1,000,000 | spcmp 2.30x vs best other bz2-9 2.21x -> WIN |
| objections | O1.wide_exp | INFO | Compression ratio wide_exp n=1,000,000 | spcmp 0.96x vs best other zstd-19 1.00x -> LOSS |
| objections | O1.model_weights | INFO | Compression ratio model_weights n=1,000,000 | spcmp 1.14x vs best other shuffle+xz-9e 1.19x -> LOSS |
| objections | O1.sensor | INFO | Compression ratio sensor n=1,000,000 | spcmp 1.20x vs best other shuffle+xz-9e 1.53x -> LOSS |
| objections | O1 | INFO | Objection: 'my compressor already compresses at Y' (ratio, same data,  | SPCMP smallest in 2/10 datasets; also includes the unsort record + Merkle commitment the others lack |
| objections | O2a | INFO | Same values, different order: raw SHA-256 vs SPCMP | raw sha256 equal=False; .pcmp bytes equal=False (unsort record legitimately differs); differing verify --info lines: ['c |
| objections | O2b | PASS | +0.0 vs -0.0 everywhere: raw hash differs, SPCMP canonical form must b | raw_hash_differs=True pcmp_identical=True |
| objections | O2c | PASS | Different NaN payloads: raw hash differs, SPCMP canonical form must be | pcmp_identical=True |
| objections | O2d | PASS | Determinism across thread counts (cross-schedule canonical form) | {'1': 'a7dba30a69f1dc0bd851af11afa451c85e2c759a3f1d17c7cc84af322f993f8d', '2': 'a7dba30a69f1dc0bd851af11afa451c85e2c759a |
| objections | O2e | PASS | Determinism across 5 repeated runs | ['a7dba30a69f1dc0bd851af11afa451c85e2c759a3f1d17c7cc84af322f993f8d', 'a7dba30a69f1dc0bd851af11afa451c85e2c759a3f1d17c7cc |
| objections | O2f | PASS | Output with forced slicing (SAMA_SLICE_MAX=285714) vs unsliced | bit-identical=True; sizes sliced/unsliced=None; verify --info differing lines=[]; canonical form independent of slicing |
| objections | O2g | INFO | Cross-machine fingerprints written (results/fingerprints.json) | run on a 2nd machine/CPU/GPU box, then: python3 report.py --compare-fingerprints other/fingerprints.json |
| objections | O3a | PASS | Random bit flips: silent corruption (accepted AND decoded to different | {'gzip(crc32)': 0, 'bz2(crc32)': 0, 'xz(sha256)': 0, 'zstd -C(xxh64)': 0, 'raw + sha256 sidecar': 0, 'SPCMP Layer 1 (ver |
| objections | O3b | PASS | Attacker rewrites data and recomputes the commitment: L1 passes (docum | L1 rc=0 (0 expected: commitment travels in file) L2 rc=1 layer=L2; baseline sha256-sidecar & zstd -C also accept a recom |
| objections | O4 | INFO | Full verify pipeline, 10,000,000 floats: sig + digest + decode + conte | DIY (openssl+sha256+zstd -d+hash) 0.167s vs verify_v2 0.066s -> 2.52x; DIY files 36,978,168 B vs .pcmp 35,113,938 B |
| objections | O5a | INFO | Reference: zlib.decompress() of a 512MiB-zeros bomb (default API, no l | input 521,832 B -> peak RSS 1034.5 MB (a streaming/limited decoder avoids this; SPCMP rejects the equivalent hostile hea |
| objections | TIME | INFO | objections wall time | 99.8s, 22 checks |
| speed | S:uniform:1000 | PASS | uniform n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:uniform:10000 | PASS | uniform n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:uniform:100000 | PASS | uniform n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:uniform:1000000 | PASS | uniform n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:uniform:10000000 | PASS | uniform n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:normal:1000 | PASS | normal n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:normal:10000 | PASS | normal n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:normal:100000 | PASS | normal n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:normal:1000000 | PASS | normal n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:normal:10000000 | PASS | normal n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_asc:1000 | PASS | sorted_asc n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_asc:10000 | PASS | sorted_asc n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_asc:100000 | PASS | sorted_asc n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_asc:1000000 | PASS | sorted_asc n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_asc:10000000 | PASS | sorted_asc n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_desc:1000 | PASS | sorted_desc n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_desc:10000 | PASS | sorted_desc n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_desc:100000 | PASS | sorted_desc n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_desc:1000000 | PASS | sorted_desc n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sorted_desc:10000000 | PASS | sorted_desc n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:dup_heavy:1000 | PASS | dup_heavy n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:dup_heavy:10000 | PASS | dup_heavy n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:dup_heavy:100000 | PASS | dup_heavy n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:dup_heavy:1000000 | PASS | dup_heavy n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:dup_heavy:10000000 | PASS | dup_heavy n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:few_unique:1000 | PASS | few_unique n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:few_unique:10000 | PASS | few_unique n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:few_unique:100000 | PASS | few_unique n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:few_unique:1000000 | PASS | few_unique n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:few_unique:10000000 | PASS | few_unique n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sawtooth:1000 | PASS | sawtooth n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sawtooth:10000 | PASS | sawtooth n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sawtooth:100000 | PASS | sawtooth n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sawtooth:1000000 | PASS | sawtooth n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:sawtooth:10000000 | PASS | sawtooth n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:subnormals:1000 | PASS | subnormals n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:subnormals:10000 | PASS | subnormals n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:subnormals:100000 | PASS | subnormals n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:subnormals:1000000 | PASS | subnormals n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:subnormals:10000000 | PASS | subnormals n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:clustered:1000 | PASS | clustered n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:clustered:10000 | PASS | clustered n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:clustered:100000 | PASS | clustered n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:clustered:1000000 | PASS | clustered n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:clustered:10000000 | PASS | clustered n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:model_weights:1000 | PASS | model_weights n=1,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:model_weights:10000 | PASS | model_weights n=10,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:model_weights:100000 | PASS | model_weights n=100,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:model_weights:1000000 | PASS | model_weights n=1,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | S:model_weights:10000000 | PASS | model_weights n=10,000,000 | roundtrip_exact=True verify_rc=0 |
| speed | C:signed_zero_mix | PASS | signed_zero_mix: values + order preserved (bit diffs only where -0/NaN | value_equal=True positions_with_different_bits=990 |
| speed | C:nan_payloads | PASS | nan_payloads: values + order preserved (bit diffs only where -0/NaN pa | value_equal=True positions_with_different_bits=1987 |
| speed | TIME | INFO | speed wall time | 44.4s, 55 checks |
| toctou | T0 | PASS | Control: original verifies | t=0.26s |
| toctou | T0c | PASS | Control: validly-signed but logically-invalid file must reject at L1 w | rc=1 layer=L1 :: Artifact: /home/swapnopam/spcmp_test/harness_work/main/toctou/evil_as_t/t.sorted.pcmp Artifact authenti |
| toctou | T_rename | PASS | Race: rename during verify_v2 (40 trials) | {'reject_L2': 10, 'accept_original': 30} |
| toctou | T_symlink | PASS | Race: symlink during verify_v2 (40 trials) | {'reject_L2': 1, 'accept_original': 39} |
| toctou | T_inplace_full | PASS | Race: inplace_full during verify_v2 (40 trials) | {'reject_L2': 7, 'accept_original': 33} |
| toctou | T_inplace_flip | PASS | Race: inplace_flip during verify_v2 (40 trials) | {'reject_L2': 5, 'accept_original': 35} |
| toctou | T_truncate | PASS | Race: truncate during verify_v2 (40 trials) | {'reject_L2': 8, 'accept_original': 32} |
| toctou | T_manifest_swap | PASS | Race: manifest_swap during verify_v2 (40 trials) | {'reject_L2': 1, 'accept_original': 39} |
| toctou | T_both_swap | PASS | Race: both_swap during verify_v2 (40 trials) | {'reject_L1': 1, 'accept_original': 29, 'reject_L2': 10} |
| toctou | T_strace | PASS | Path-based syscalls on artifact (single-fd check) | 1 open() of artifact path, 1 total path syscalls; first: 407294 open("/home/swapnopam/spcmp_test/harness_work/main/tocto |
| toctou | TIME | INFO | toctou wall time | 68.9s, 10 checks |
