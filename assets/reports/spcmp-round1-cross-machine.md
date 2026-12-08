
# SPCMP / PCMP cross-machine test report: acme_corp

Generated 2026-12-02 20:41 UTC. Phase 1 started 2026-12-02T19:51:30Z, phase 2 finished 2026-12-02T20:24:59Z.

## 1. Summary

| item | result |
|---|---|
| Overall verdict | PASS |
| Signer and verifier on different machines | yes |
| Dataset | acme_corp, seed 20260602, 33554437 float32 (128.00 MiB) |
| Sorted .pcmp size | 31.50 MiB |
| Baseline verify / verify_v2 | rc 0 / 0 |
| Adversarial suite | PASS (663 cases) |
| sorted.pcmp == unsorted.sorted.pcmp | True |
| Unsorted sha256 == original | True |
| Regenerated sha256 == original | True |
| Original sha256 | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |
| Unsorted sha256 | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |
| Regenerated sha256 | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |

## 2. Scope: what this test is and is not about

The codec and the verifiers work on a stream of 32-bit words. They do not know whether a word came from a salary, a customer name, a timestamp or part of a document. The float32 encoding in this run is a test vehicle, not a limit on what can be stored: anything that can be written as bytes can be carried as words. That is why the dataset is a mixed company database (7 tables) and not a single numeric column.

What the results below support: (a) the sorted file is verifiable for ordering, permutation and Merkle commitment; (b) the file is authenticated by signature and exact-byte SHA-256; (c) the original bytes come back bit-for-bit after unsort, whatever the original words represented. What they do not yet support: a claim across many datasets. This is one dataset, one seed, one run. See section 10.

## 3. Procedure

Phase 1 (signer machine): generate a synthetic company database as float32 with no NaN and no signed zero; spcmp sort; pcmp_sign keygen; pcmp_sign sign (default and blake3 digest); record machine to sign_machine1.json; sha256sum and zstd -19 (plain and byte-shuffled) of the original; ls -lh; delete the .bin and compressed files.

Phase 2 (verifier machine): refuse to run if the machine matches sign_machine1.json; verify and verify_v2; adversarial suite against the .pcmp, its manifest, the key id and public key arguments, with backup and restore after each case; spcmp unsort; compare sha256 of the unsorted file with the original; spcmp sort of the unsorted file and sha256 comparison with the original sorted file; regenerate the original with the generator and compare again.

## 4. Machines

| field | signer (phase 1) | verifier (phase 2) |
|---|---|---|
| hostname | 903b3ac4ecf6 | 5cf9b2282000 |
| cpu_model | Intel(R) Xeon(R) CPU @ 2.20GHz | AMD EPYC 7B13 |
| logical_cores | 2 | 24 |
| arch | x86_64 | x86_64 |
| mem_total_kb | 13286932 | 49334440 |
| os | Linux-6.6.159+-x86_64-with-glibc2.39 | Linux-6.6.159+-x86_64-with-glibc2.39 |
| kernel | 6.6.159+ | 6.6.159+ |
| python | 3.13.18 | 3.13.18 |
| is_colab | True | True |
| fingerprint | 62ef14d26ced8f4e476329602512a969972cffd056bd5b3232154e42af152b0b | 35ba90f278354306ee5b6cc00bc88d47d00e5837a974e793662437012878015d |

| CPU flags | values |
|---|---|
| only on signer | arch_capabilities hle md_clear rtm ss xtopology |
| only on verifier | clflushopt clwb clzero cmp_legacy cr8_legacy extd_apicid fsrm fxsr_opt misalignsse mmxext osvw rdpid sha_ni sse4a topoext umip vaes vmmcall vpclmulqdq xgetbv1 xsavec xsaveerptr |
| shared count | 71 |

## 5. Dataset and data types

| table | records |
|---|---|
| employees | 7175 |
| customers | 28800 |
| products | 18113 |
| orders | 123253 |
| ledger | 88049 |
| tickets | 52783 |
| telemetry | 35205 |

| sanitization | count |
|---|---|
| nan_replaced | 4737 |
| neg_zero_replaced | 1989 |
| inf_clipped | 0 |
| underflow_neg_zero_fixed | 0 |
| NaN / Inf / -0.0 remaining | 0 / 0 / 0 |

### 5.1 Kinds of data a company database contains

Each table mixes several kinds of values. The table below lists them and says how each reaches the codec, so it is clear what the test covers beyond plain numbers.

| type | examples | how it reaches the codec | what it stresses |
|---|---|---|---|
| Numeric (amounts, quantities, readings) | ledger amounts, order totals, telemetry | Stored directly as float32. Exact for integers up to 16,777,216; larger values need scaling or splitting. | Smooth or clustered values. The easiest case for sorting-based and byte-plane codecs. |
| Identifiers (IDs, SKUs, order numbers) | customer id, product SKU, order id | Integer ids as numeric words, or code strings packed as bytes. | Near-unique values with little redundancy. Tests whether the codec relies on repetition. |
| Names and short strings | employee name, customer name, product title | Text bytes (UTF-8) packed 4 per 32-bit word, or a dictionary index into a string table. | Many distinct, variable-length values. Bit patterns look nothing like smooth numbers. |
| Free text | ticket descriptions, notes, comments | Same as names, but long and variable. Padded to a whole number of words. | Large, mixed-entropy blocks. Padding and length handling must round-trip exactly. |
| Categorical / enum | status, country, department | Small integer codes or dictionary indexes. | Heavy repetition. Best case for dictionary and run-length style codecs. |
| Timestamps and dates | created_at, shipped_at | Epoch seconds or days as numeric words (split into two words if 64-bit). | Monotone or near-monotone runs. Rewards ordering-aware methods. |
| Booleans / flags | is_active, is_refunded | 0/1 or bit-packed flags. | Very low entropy per word. Tests overhead on trivial values. |
| Binary / blobs | attachments, hashes, encrypted fields | Raw bytes packed into 32-bit words. | Near-random bits. Nothing to gain; the codec must stay lossless and not blow up. |

The generator did not record a per-column schema in phase1_results.json, so this run cannot state which column used which encoding. To make that explicit, have dataset_gen.py write meta['columns'] as {table: {column: type}}; this report prints it here automatically.

Sanitization: 4737 NaN and 1989 negative-zero words were replaced before sorting, because floats need a strict total order. Any word derived from text can land on those bit patterns. This run does not show how the pipeline treats raw arbitrary bytes that decode as NaN or -0.0, so that case is open.

## 6. Phase 1 results

| step | exit | real s | user s | sys s |
|---|---|---|---|---|
| Generate dataset (float32) | 0 | 29.105 | 26.963 | 0.776 |
| SPCMP sort | 0 | 3.145 | 3.888 | 0.180 |
| Keygen | 0 | 0.623 | 0.526 | 0.001 |
| Sign (default digest) | 0 | 0.619 | 0.594 | 0.018 |
| Sign (blake3 digest) | 1 | 0.565 | 0.503 | 0.017 |
| Re-sign (default digest) to leave a valid signed state | 1 | 0.626 | 0.606 | 0.018 |
| sha256sum original | 0 | 0.424 | 0.402 | 0.021 |
| zstd -19 | 0 | 177.261 | 174.827 | 0.361 |
| Byte-shuffle (4 byte planes) | 0 | 0.557 | - | - |
| shuffle + zstd -19 | 0 | 111.730 | 110.393 | 0.263 |
| ls -lh | 0 | - | - | - |
| ls -lh (after cleanup) | 0 | - | - | - |

| file | bytes | size | ratio vs .bin |
|---|---|---|---|
| acme_corp.bin | 134217748 | 128.00 MiB | 1.000x |
| acme_corp.bin.zst | 12848984 | 12.25 MiB | 10.446x |
| acme_corp.shuf.bin | 134217748 | 128.00 MiB | 1.000x |
| acme_corp.shuf.bin.zst | 12941781 | 12.34 MiB | 10.371x |
| acme_corp.sorted.pcmp | 33029577 | 31.50 MiB | 4.064x |

| signing | value |
|---|---|
| key id | testkey |
| digests run | default, blake3 |
| final digest | default |
| public key sha256 | 547299a02f76ed0c13cf2765097601e6ff87ab60fb841127404a54bc2685105b |
| sorted sha256 | 0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f |
| manifest | acme_corp.sorted.pcmp.manifest.json |
| manifest sha256 | 3ae622b9f98387430c9e4a63c2725b95e495b88105a84a5882221394d3b321f4 |

## 7. Phase 2 results

| step | exit | real s | user s | sys s |
|---|---|---|---|---|
| verify (baseline) | 0 | 0.182 | 0.789 | 0.029 |
| verify_v2 (baseline) | 0 | 0.204 | 0.816 | 0.062 |
| verify (post-restore) | 0 | 0.149 | 0.755 | 0.034 |
| verify_v2 (post-restore) | 0 | 0.283 | 0.842 | 0.035 |
| SPCMP unsort | 0 | 1.612 | 1.107 | 0.160 |
| sha256sum unsorted | 0 | 0.096 | 0.087 | 0.009 |
| SPCMP sort (of unsorted.bin) | 0 | 0.895 | 3.594 | 0.294 |
| sha256sum sorted.pcmp and unsorted.sorted.pcmp | 0 | 0.049 | 0.039 | 0.010 |
| Regenerate original via dataset_gen.py | 0 | 15.263 | 14.951 | 0.311 |
| sha256sum regenerated | 0 | 0.100 | 0.083 | 0.017 |

### 7.1 Adversarial suite

663 cases in 171.3 s, seed 26369086. Verdict: PASS. PASS = both verifiers rejected. FAIL = both accepted (the real failure). CAUGHT-V2 = verify (format check) accepted, verify_v2 rejected. CAUGHT-V1 = verify_v2 accepted, verify rejected (worth a look). Cases marked v2 are judged on verify_v2 alone (the plain verifier has no key). ACCEPTED/REJECTED rows are benign-equivalent edits, informational only. Original restored and sha256-verified after every case; post-restore verification clean: True.

| category | PASS | CAUGHT-V2 | CAUGHT-V1 | FAIL | OK | BROKEN | ACCEPTED | REJECTED | MIXED | N/A | CRASH | HANG |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| forged-signer | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| control | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| expected-key-id | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| public-key | 9 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| manifest-structure | 0 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| manifest-benign | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 2 | 1 | 0 | 0 |
| manifest-delete | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| manifest-field | 0 | 117 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| manifest-duplicate-key | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-header | 62 | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| pcmp-bitflip | 33 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-block | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-domain | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-length | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-whole | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-fuzz | 150 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pcmp-header-fuzz | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| manifest-fuzz | 0 | 75 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| consistency | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |

No findings: no case was accepted by both verifiers, and none was accepted by verify_v2 alone; no crash or hang.

### 7.3 Hash comparison

| hash | value |
|---|---|
| original (phase 1) | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |
| unsorted | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |
| regenerated | 22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44 |
| unsorted == original | True |
| regenerated == original | True |

### 7.4 Re-sort of the unsorted file

| item | value |
|---|---|
| sha256 [name].sorted.pcmp | 0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f |
| sha256 [name].unsorted.sorted.pcmp | 0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f |
| identical | True |
| transfer integrity (received == recorded at signing) | True |

## 8. Names and strings in the adversarial suite

Strings appear in this test in two places. In the payload, they are ordinary words and are covered by the bit-exact round trip (sections 7.3 and 7.4). In the signed metadata (artifact name, key id, digest name, signature), they are attack surface. The table groups the string-style edits from the suite. It covers metadata strings, not payload strings.

| string / name edit | cases | rejected | accepted or mixed | example |
|---|---|---|---|---|
| Unicode lookalike (homoglyph) | 4 | 4 | 0 | Cyrillic homoglyph |
| Invalid UTF-8 / BOM | 2 | 1 | 1 | invalid UTF-8 |
| NUL byte appended | 8 | 8 | 0 | payload/artifact_name: NUL suffix |
| Oversized string (100 KB to 32 MiB) | 13 | 13 | 0 | 100 KB id |
| Whitespace padding | 10 | 10 | 0 | trailing space |
| Case change | 6 | 5 | 1 | payload/artifact_name: upper-cased |
| One-character edit | 17 | 17 | 0 | one char off |
| Wrong type (list, object, string, null) | 32 | 32 | 0 | /dev/null |
| Appended text | 9 | 9 | 0 | appended x |
| Empty or wildcard | 14 | 14 | 0 | empty |
| Same-length overwrite (zeros) | 8 | 8 | 0 | payload/artifact_name: zeros same length |

Rejected means the combined verifier refused the artifact. Accepted or mixed rows are edits designed to be harmless (for example a UTF-8 byte-order mark) and are informational. Name edits that change the artifact name, even by one character or a lookalike letter, are rejected by verify_v2 while the plain format check (verify) still accepts them, which is the reason to use the signed verifier when authenticity matters.

## 9. Comparison with common alternatives

| method | output | ratio | encode time s | check without full decode | authentication |
|---|---|---|---|---|---|
| SPCMP sort + sign | 31.50 MiB | 4.1x | 3.145 | verify 0.182 s, verify_v2 0.204 s (ordering, permutation, Merkle root) | signature + exact-byte SHA-256 |
| zstd -19 | 12.25 MiB | 10.4x | 177.261 | no; decompress, then hash | none built in |
| byte-shuffle + zstd -19 | 12.34 MiB | 10.4x | 112.287 | no; decompress, unshuffle, hash | none built in |

Reading the numbers (same signer machine, same input). zstd -19 gives the smaller file here: 12.25 MiB against 31.50 MiB. SPCMP sort finished in 3.145 s against 177.261 s for zstd -19, about 56 times faster, and its output carries a checkable proof and a signature. Byte-shuffling did not help on this data (12.34 MiB after shuffle).

So the pitch is not best compression ratio. It is a representation that is fast to produce, cheap to verify, authenticated, and exactly reversible. If the only goal is the smallest archive, zstd or a stronger general codec wins on this dataset. If a recipient must check integrity and ordering without trusting the sender or decoding everything, a plain compressed file has no equivalent, and a signed zstd archive would still need its own verification layer.

Not measured in this run: xz, brotli, blosc, Parquet or Arrow, and decode time for the zstd files. Add them before making a claim against those tools.

## 10. Observations and limits

Steps that exited non-zero. These are listed because the summary verdict does not show them.

| phase | step | exit | first error line |
|---|---|---|---|
| Phase 1 | Sign (blake3 digest) | 1 | ERROR: manifest already exists (use --force to replace): acme_corp.sorted.pcmp.manifest.json |
| Phase 1 | Re-sign (default digest) to leave a valid signed state | 1 | ERROR: manifest already exists (use --force to replace): acme_corp.sorted.pcmp.manifest.json |

The signing table in section 6 lists blake3 among the digests run, but the blake3 sign step failed because a manifest already existed. Treat blake3 as not exercised in this run. Re-run with --force, or sign into a separate file, to cover it.

Limit: One dataset, one seed and one run. The data is synthetic.

Limit: Phase 1 and phase 2 ran on different machines, so timing across phases is not directly comparable. Same-phase timings are.

Limit: Compression comparisons cover zstd only and a single level.

Limit: The string and name results cover signed metadata. Payload strings are covered only by the bit-exact round trip.

## Appendix A. All adversarial cases

| # | category | case | expect | status | verify rc | verify_v2 rc |
|---|---|---|---|---|---|---|
| 1 | forged-signer | attacker-signed manifest (key-id testkey) placed next to original .pcmp | v2 | PASS | 0 | 1 |
| 2 | forged-signer | attacker-signed copy (key-id testkey), legit pub + expected id | v2 | PASS | 0 | 1 |
| 3 | forged-signer | attacker-signed manifest (key-id attacker) placed next to original .pcmp | v2 | N/A | - | - |
| 4 | forged-signer | attacker-signed copy (key-id attacker), legit pub + expected id | v2 | N/A | - | - |
| 5 | control | verify_v2 accepts a valid signature from a different key when told to trust it | control | N/A | - | - |
| 6 | expected-key-id | one char off | v2 | PASS | 0 | 1 |
| 7 | expected-key-id | appended x | v2 | PASS | 0 | 1 |
| 8 | expected-key-id | empty | v2 | PASS | 0 | 1 |
| 9 | expected-key-id | wildcard | v2 | PASS | 0 | 1 |
| 10 | expected-key-id | trailing space | v2 | PASS | 0 | 1 |
| 11 | expected-key-id | leading space | v2 | PASS | 0 | 1 |
| 12 | expected-key-id | 100 KB id | v2 | PASS | 0 | 1 |
| 13 | expected-key-id | upper-case | v2 | PASS | 0 | 1 |
| 14 | expected-key-id | truncated | v2 | PASS | 0 | 1 |
| 15 | expected-key-id | Cyrillic homoglyph | v2 | PASS | 0 | 1 |
| 16 | public-key | truncated to half | v2 | PASS | 0 | 1 |
| 17 | public-key | one body char changed | v2 | PASS | 0 | 1 |
| 18 | public-key | empty file | v2 | PASS | 0 | 1 |
| 19 | public-key | garbage text | v2 | PASS | 0 | 1 |
| 20 | public-key | random binary | v2 | PASS | 0 | 1 |
| 21 | public-key | trailing data after END line (PEM readers normally ignore it) | info | ACCEPTED | 0 | 0 |
| 22 | public-key | CRLF line endings (benign) | info | ACCEPTED | 0 | 0 |
| 23 | public-key | extra trailing newline (benign) | info | ACCEPTED | 0 | 0 |
| 24 | public-key | nonexistent path | v2 | PASS | 0 | 1 |
| 25 | public-key | directory | v2 | PASS | 0 | 1 |
| 26 | public-key | /dev/null | v2 | PASS | 0 | 1 |
| 27 | public-key | attacker public key | v2 | PASS | 0 | 1 |
| 28 | manifest-structure | empty file | both | CAUGHT-V2 | 0 | 1 |
| 29 | manifest-structure | {} | both | CAUGHT-V2 | 0 | 1 |
| 30 | manifest-structure | [] | both | CAUGHT-V2 | 0 | 1 |
| 31 | manifest-structure | null | both | CAUGHT-V2 | 0 | 1 |
| 32 | manifest-structure | bare number | both | CAUGHT-V2 | 0 | 1 |
| 33 | manifest-structure | truncated JSON | both | CAUGHT-V2 | 0 | 1 |
| 34 | manifest-structure | invalid UTF-8 | both | CAUGHT-V2 | 0 | 1 |
| 35 | manifest-structure | random 4 KiB binary | both | CAUGHT-V2 | 0 | 1 |
| 36 | manifest-structure | 100k nested arrays | both | CAUGHT-V2 | 0 | 1 |
| 37 | manifest-structure | 50k nested objects | both | CAUGHT-V2 | 0 | 1 |
| 38 | manifest-structure | 32 MiB string value | both | CAUGHT-V2 | 0 | 1 |
| 39 | manifest-structure | first 4 KiB of the .pcmp | both | CAUGHT-V2 | 0 | 1 |
| 40 | manifest-structure | trailing garbage | both | CAUGHT-V2 | 0 | 1 |
| 41 | manifest-structure | trailing NUL byte | both | CAUGHT-V2 | 0 | 1 |
| 42 | manifest-structure | leading garbage | both | CAUGHT-V2 | 0 | 1 |
| 43 | manifest-structure | document concatenated with itself | both | CAUGHT-V2 | 0 | 1 |
| 44 | manifest-structure | truncated by 16 bytes | both | CAUGHT-V2 | 0 | 1 |
| 45 | manifest-structure | middle byte flipped | both | CAUGHT-V2 | 0 | 1 |
| 46 | manifest-structure | manifest removed | both | CAUGHT-V2 | 0 | 1 |
| 47 | manifest-benign | re-serialized unchanged (format control) | info | N/A | - | - |
| 48 | manifest-benign | keys reversed | info | ACCEPTED | 0 | 0 |
| 49 | manifest-benign | compact JSON | info | ACCEPTED | 0 | 0 |
| 50 | manifest-benign | indent=8 | info | ACCEPTED | 0 | 0 |
| 51 | manifest-benign | UTF-8 BOM prefix | info | MIXED | 0 | 1 |
| 52 | manifest-benign | CRLF line endings | info | ACCEPTED | 0 | 0 |
| 53 | manifest-benign | trailing newline toggled | info | ACCEPTED | 0 | 0 |
| 54 | manifest-benign | manifest mtime changed | info | ACCEPTED | 0 | 0 |
| 55 | manifest-delete | delete payload | both | CAUGHT-V2 | 0 | 1 |
| 56 | manifest-field | payload: emptied | both | CAUGHT-V2 | 0 | 1 |
| 57 | manifest-field | payload: null | both | CAUGHT-V2 | 0 | 1 |
| 58 | manifest-field | payload: replaced by string | both | CAUGHT-V2 | 0 | 1 |
| 59 | manifest-delete | delete payload/artifact_name | both | CAUGHT-V2 | 0 | 1 |
| 60 | manifest-field | payload/artifact_name: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 61 | manifest-field | payload/artifact_name: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 62 | manifest-field | payload/artifact_name: emptied | both | CAUGHT-V2 | 0 | 1 |
| 63 | manifest-field | payload/artifact_name: appended x | both | CAUGHT-V2 | 0 | 1 |
| 64 | manifest-field | payload/artifact_name: leading space | both | CAUGHT-V2 | 0 | 1 |
| 65 | manifest-field | payload/artifact_name: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 66 | manifest-field | payload/artifact_name: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 67 | manifest-field | payload/artifact_name: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 68 | manifest-field | payload/artifact_name: Cyrillic homoglyph | both | CAUGHT-V2 | 0 | 1 |
| 69 | manifest-field | payload/artifact_name: upper-cased | both | CAUGHT-V2 | 0 | 1 |
| 70 | manifest-field | payload/artifact_name: null | both | CAUGHT-V2 | 0 | 1 |
| 71 | manifest-field | payload/artifact_name: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 72 | manifest-field | payload/artifact_name: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 73 | manifest-delete | delete payload/artifact_sha256 | both | CAUGHT-V2 | 0 | 1 |
| 74 | manifest-field | payload/artifact_sha256: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 75 | manifest-field | payload/artifact_sha256: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 76 | manifest-field | payload/artifact_sha256: emptied | both | CAUGHT-V2 | 0 | 1 |
| 77 | manifest-field | payload/artifact_sha256: appended x | both | CAUGHT-V2 | 0 | 1 |
| 78 | manifest-field | payload/artifact_sha256: leading space | both | CAUGHT-V2 | 0 | 1 |
| 79 | manifest-field | payload/artifact_sha256: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 80 | manifest-field | payload/artifact_sha256: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 81 | manifest-field | payload/artifact_sha256: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 82 | manifest-field | payload/artifact_sha256: Cyrillic homoglyph | both | CAUGHT-V2 | 0 | 1 |
| 83 | manifest-benign | payload/artifact_sha256: upper-cased | info | MIXED | 0 | 1 |
| 84 | manifest-field | payload/artifact_sha256: null | both | CAUGHT-V2 | 0 | 1 |
| 85 | manifest-field | payload/artifact_sha256: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 86 | manifest-field | payload/artifact_sha256: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 87 | manifest-delete | delete payload/artifact_size | both | CAUGHT-V2 | 0 | 1 |
| 88 | manifest-field | payload/artifact_size: +1 | both | CAUGHT-V2 | 0 | 1 |
| 89 | manifest-field | payload/artifact_size: -1 | both | CAUGHT-V2 | 0 | 1 |
| 90 | manifest-field | payload/artifact_size: zero | both | CAUGHT-V2 | 0 | 1 |
| 91 | manifest-field | payload/artifact_size: negated | both | CAUGHT-V2 | 0 | 1 |
| 92 | manifest-field | payload/artifact_size: x 2^32 | both | CAUGHT-V2 | 0 | 1 |
| 93 | manifest-field | payload/artifact_size: 1e308 | both | CAUGHT-V2 | 0 | 1 |
| 94 | manifest-field | payload/artifact_size: 2^53+1 | both | CAUGHT-V2 | 0 | 1 |
| 95 | manifest-field | payload/artifact_size: as string | both | CAUGHT-V2 | 0 | 1 |
| 96 | manifest-field | payload/artifact_size: true | both | CAUGHT-V2 | 0 | 1 |
| 97 | manifest-field | payload/artifact_size: NaN | both | CAUGHT-V2 | 0 | 1 |
| 98 | manifest-field | payload/artifact_size: half step | both | CAUGHT-V2 | 0 | 1 |
| 99 | manifest-field | payload/artifact_size: null | both | CAUGHT-V2 | 0 | 1 |
| 100 | manifest-field | payload/artifact_size: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 101 | manifest-field | payload/artifact_size: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 102 | manifest-delete | delete payload/digest_algorithm | both | CAUGHT-V2 | 0 | 1 |
| 103 | manifest-field | payload/digest_algorithm: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 104 | manifest-field | payload/digest_algorithm: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 105 | manifest-field | payload/digest_algorithm: emptied | both | CAUGHT-V2 | 0 | 1 |
| 106 | manifest-field | payload/digest_algorithm: appended x | both | CAUGHT-V2 | 0 | 1 |
| 107 | manifest-field | payload/digest_algorithm: leading space | both | CAUGHT-V2 | 0 | 1 |
| 108 | manifest-field | payload/digest_algorithm: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 109 | manifest-field | payload/digest_algorithm: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 110 | manifest-field | payload/digest_algorithm: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 111 | manifest-field | payload/digest_algorithm: lower-cased | both | CAUGHT-V2 | 0 | 1 |
| 112 | manifest-field | payload/digest_algorithm: null | both | CAUGHT-V2 | 0 | 1 |
| 113 | manifest-field | payload/digest_algorithm: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 114 | manifest-field | payload/digest_algorithm: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 115 | manifest-delete | delete payload/key_id | both | CAUGHT-V2 | 0 | 1 |
| 116 | manifest-field | payload/key_id: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 117 | manifest-field | payload/key_id: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 118 | manifest-field | payload/key_id: emptied | both | CAUGHT-V2 | 0 | 1 |
| 119 | manifest-field | payload/key_id: appended x | both | CAUGHT-V2 | 0 | 1 |
| 120 | manifest-field | payload/key_id: leading space | both | CAUGHT-V2 | 0 | 1 |
| 121 | manifest-field | payload/key_id: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 122 | manifest-field | payload/key_id: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 123 | manifest-field | payload/key_id: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 124 | manifest-field | payload/key_id: Cyrillic homoglyph | both | CAUGHT-V2 | 0 | 1 |
| 125 | manifest-field | payload/key_id: upper-cased | both | CAUGHT-V2 | 0 | 1 |
| 126 | manifest-field | payload/key_id: null | both | CAUGHT-V2 | 0 | 1 |
| 127 | manifest-field | payload/key_id: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 128 | manifest-field | payload/key_id: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 129 | manifest-delete | delete payload/manifest_type | both | CAUGHT-V2 | 0 | 1 |
| 130 | manifest-field | payload/manifest_type: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 131 | manifest-field | payload/manifest_type: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 132 | manifest-field | payload/manifest_type: emptied | both | CAUGHT-V2 | 0 | 1 |
| 133 | manifest-field | payload/manifest_type: appended x | both | CAUGHT-V2 | 0 | 1 |
| 134 | manifest-field | payload/manifest_type: leading space | both | CAUGHT-V2 | 0 | 1 |
| 135 | manifest-field | payload/manifest_type: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 136 | manifest-field | payload/manifest_type: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 137 | manifest-field | payload/manifest_type: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 138 | manifest-field | payload/manifest_type: upper-cased | both | CAUGHT-V2 | 0 | 1 |
| 139 | manifest-field | payload/manifest_type: null | both | CAUGHT-V2 | 0 | 1 |
| 140 | manifest-field | payload/manifest_type: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 141 | manifest-field | payload/manifest_type: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 142 | manifest-delete | delete payload/profile | both | CAUGHT-V2 | 0 | 1 |
| 143 | manifest-field | payload/profile: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 144 | manifest-field | payload/profile: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 145 | manifest-field | payload/profile: emptied | both | CAUGHT-V2 | 0 | 1 |
| 146 | manifest-field | payload/profile: appended x | both | CAUGHT-V2 | 0 | 1 |
| 147 | manifest-field | payload/profile: leading space | both | CAUGHT-V2 | 0 | 1 |
| 148 | manifest-field | payload/profile: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 149 | manifest-field | payload/profile: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 150 | manifest-field | payload/profile: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 151 | manifest-field | payload/profile: lower-cased | both | CAUGHT-V2 | 0 | 1 |
| 152 | manifest-field | payload/profile: null | both | CAUGHT-V2 | 0 | 1 |
| 153 | manifest-field | payload/profile: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 154 | manifest-field | payload/profile: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 155 | manifest-delete | delete payload/signature_algorithm | both | CAUGHT-V2 | 0 | 1 |
| 156 | manifest-field | payload/signature_algorithm: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 157 | manifest-field | payload/signature_algorithm: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 158 | manifest-field | payload/signature_algorithm: emptied | both | CAUGHT-V2 | 0 | 1 |
| 159 | manifest-field | payload/signature_algorithm: appended x | both | CAUGHT-V2 | 0 | 1 |
| 160 | manifest-field | payload/signature_algorithm: leading space | both | CAUGHT-V2 | 0 | 1 |
| 161 | manifest-field | payload/signature_algorithm: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 162 | manifest-field | payload/signature_algorithm: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 163 | manifest-field | payload/signature_algorithm: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 164 | manifest-field | payload/signature_algorithm: upper-cased | both | CAUGHT-V2 | 0 | 1 |
| 165 | manifest-field | payload/signature_algorithm: lower-cased | both | CAUGHT-V2 | 0 | 1 |
| 166 | manifest-field | payload/signature_algorithm: null | both | CAUGHT-V2 | 0 | 1 |
| 167 | manifest-field | payload/signature_algorithm: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 168 | manifest-field | payload/signature_algorithm: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 169 | manifest-delete | delete signature | both | CAUGHT-V2 | 0 | 1 |
| 170 | manifest-field | signature: last char changed | both | CAUGHT-V2 | 0 | 1 |
| 171 | manifest-field | signature: first char changed | both | CAUGHT-V2 | 0 | 1 |
| 172 | manifest-field | signature: emptied | both | CAUGHT-V2 | 0 | 1 |
| 173 | manifest-field | signature: appended x | both | CAUGHT-V2 | 0 | 1 |
| 174 | manifest-field | signature: leading space | both | CAUGHT-V2 | 0 | 1 |
| 175 | manifest-field | signature: NUL suffix | both | CAUGHT-V2 | 0 | 1 |
| 176 | manifest-field | signature: zeros same length | both | CAUGHT-V2 | 0 | 1 |
| 177 | manifest-field | signature: 1 MiB string | both | CAUGHT-V2 | 0 | 1 |
| 178 | manifest-field | signature: upper-cased | both | CAUGHT-V2 | 0 | 1 |
| 179 | manifest-field | signature: lower-cased | both | CAUGHT-V2 | 0 | 1 |
| 180 | manifest-field | signature: null | both | CAUGHT-V2 | 0 | 1 |
| 181 | manifest-field | signature: wrapped in list | both | CAUGHT-V2 | 0 | 1 |
| 182 | manifest-field | signature: wrapped in object | both | CAUGHT-V2 | 0 | 1 |
| 183 | manifest-duplicate-key | signature: tampered duplicate placed first | both | CAUGHT-V2 | 0 | 1 |
| 184 | manifest-duplicate-key | signature: tampered duplicate placed last | both | CAUGHT-V2 | 0 | 1 |
| 185 | manifest-field | unknown extra top-level field | info | MIXED | 0 | 1 |
| 186 | pcmp-header | benign: mtime changed | info | ACCEPTED | 0 | 0 |
| 187 | pcmp-header | flip bit 7 at offset 0 | both | PASS | 1 | 1 |
| 188 | pcmp-header | flip bit 7 at offset 1 | both | PASS | 1 | 1 |
| 189 | pcmp-header | flip bit 7 at offset 2 | both | PASS | 1 | 1 |
| 190 | pcmp-header | flip bit 7 at offset 3 | both | PASS | 1 | 1 |
| 191 | pcmp-header | flip bit 7 at offset 4 | both | PASS | 1 | 1 |
| 192 | pcmp-header | flip bit 7 at offset 5 | both | PASS | 1 | 1 |
| 193 | pcmp-header | flip bit 7 at offset 6 | both | PASS | 1 | 1 |
| 194 | pcmp-header | flip bit 7 at offset 7 | both | PASS | 1 | 1 |
| 195 | pcmp-header | flip bit 7 at offset 8 | both | PASS | 1 | 1 |
| 196 | pcmp-header | flip bit 7 at offset 9 | both | PASS | 1 | 1 |
| 197 | pcmp-header | flip bit 7 at offset 10 | both | PASS | 1 | 1 |
| 198 | pcmp-header | flip bit 7 at offset 11 | both | PASS | 1 | 1 |
| 199 | pcmp-header | flip bit 7 at offset 12 | both | PASS | 1 | 1 |
| 200 | pcmp-header | flip bit 7 at offset 13 | both | PASS | 1 | 1 |
| 201 | pcmp-header | flip bit 7 at offset 14 | both | PASS | 1 | 1 |
| 202 | pcmp-header | flip bit 7 at offset 15 | both | PASS | 1 | 1 |
| 203 | pcmp-header | flip bit 7 at offset 16 | both | PASS | 1 | 1 |
| 204 | pcmp-header | flip bit 7 at offset 17 | both | PASS | 1 | 1 |
| 205 | pcmp-header | flip bit 7 at offset 18 | both | PASS | 1 | 1 |
| 206 | pcmp-header | flip bit 7 at offset 19 | both | PASS | 1 | 1 |
| 207 | pcmp-header | flip bit 7 at offset 20 | both | PASS | 1 | 1 |
| 208 | pcmp-header | flip bit 7 at offset 21 | both | PASS | 1 | 1 |
| 209 | pcmp-header | flip bit 7 at offset 22 | both | PASS | 1 | 1 |
| 210 | pcmp-header | flip bit 7 at offset 23 | both | PASS | 1 | 1 |
| 211 | pcmp-header | flip bit 7 at offset 24 | both | PASS | 1 | 1 |
| 212 | pcmp-header | flip bit 7 at offset 25 | both | PASS | 1 | 1 |
| 213 | pcmp-header | flip bit 7 at offset 26 | both | PASS | 1 | 1 |
| 214 | pcmp-header | flip bit 7 at offset 27 | both | PASS | 1 | 1 |
| 215 | pcmp-header | flip bit 7 at offset 28 | both | PASS | 1 | 1 |
| 216 | pcmp-header | flip bit 7 at offset 29 | both | PASS | 1 | 1 |
| 217 | pcmp-header | flip bit 7 at offset 30 | both | PASS | 1 | 1 |
| 218 | pcmp-header | flip bit 7 at offset 31 | both | PASS | 1 | 1 |
| 219 | pcmp-header | flip bit 7 at offset 32 | both | PASS | 1 | 1 |
| 220 | pcmp-header | flip bit 7 at offset 33 | both | PASS | 1 | 1 |
| 221 | pcmp-header | flip bit 7 at offset 34 | both | PASS | 1 | 1 |
| 222 | pcmp-header | flip bit 7 at offset 35 | both | PASS | 1 | 1 |
| 223 | pcmp-header | flip bit 7 at offset 36 | both | PASS | 1 | 1 |
| 224 | pcmp-header | flip bit 7 at offset 37 | both | PASS | 1 | 1 |
| 225 | pcmp-header | flip bit 7 at offset 38 | both | PASS | 1 | 1 |
| 226 | pcmp-header | flip bit 7 at offset 39 | both | PASS | 1 | 1 |
| 227 | pcmp-header | flip bit 7 at offset 40 | both | CAUGHT-V2 | 0 | 1 |
| 228 | pcmp-header | flip bit 7 at offset 41 | both | PASS | 1 | 1 |
| 229 | pcmp-header | flip bit 7 at offset 42 | both | PASS | 1 | 1 |
| 230 | pcmp-header | flip bit 7 at offset 43 | both | PASS | 1 | 1 |
| 231 | pcmp-header | flip bit 7 at offset 44 | both | PASS | 1 | 1 |
| 232 | pcmp-header | flip bit 7 at offset 45 | both | PASS | 1 | 1 |
| 233 | pcmp-header | flip bit 7 at offset 46 | both | PASS | 1 | 1 |
| 234 | pcmp-header | flip bit 7 at offset 47 | both | PASS | 1 | 1 |
| 235 | pcmp-header | flip bit 7 at offset 48 | both | PASS | 1 | 1 |
| 236 | pcmp-header | flip bit 7 at offset 49 | both | PASS | 1 | 1 |
| 237 | pcmp-header | flip bit 7 at offset 50 | both | PASS | 1 | 1 |
| 238 | pcmp-header | flip bit 7 at offset 51 | both | CAUGHT-V2 | 0 | 1 |
| 239 | pcmp-header | flip bit 7 at offset 52 | both | PASS | 1 | 1 |
| 240 | pcmp-header | flip bit 7 at offset 53 | both | PASS | 1 | 1 |
| 241 | pcmp-header | flip bit 7 at offset 54 | both | PASS | 1 | 1 |
| 242 | pcmp-header | flip bit 7 at offset 55 | both | PASS | 1 | 1 |
| 243 | pcmp-header | flip bit 7 at offset 56 | both | PASS | 1 | 1 |
| 244 | pcmp-header | flip bit 7 at offset 57 | both | PASS | 1 | 1 |
| 245 | pcmp-header | flip bit 7 at offset 58 | both | PASS | 1 | 1 |
| 246 | pcmp-header | flip bit 7 at offset 59 | both | PASS | 1 | 1 |
| 247 | pcmp-header | flip bit 7 at offset 60 | both | PASS | 1 | 1 |
| 248 | pcmp-header | flip bit 7 at offset 61 | both | PASS | 1 | 1 |
| 249 | pcmp-header | flip bit 7 at offset 62 | both | PASS | 1 | 1 |
| 250 | pcmp-header | flip bit 7 at offset 63 | both | PASS | 1 | 1 |
| 251 | pcmp-bitflip | flip bit 0 at offset 0 | both | PASS | 1 | 1 |
| 252 | pcmp-bitflip | flip bit 0 at offset 1000896 | both | PASS | 1 | 1 |
| 253 | pcmp-bitflip | flip bit 0 at offset 2001792 | both | PASS | 1 | 1 |
| 254 | pcmp-bitflip | flip bit 0 at offset 3002688 | both | PASS | 1 | 1 |
| 255 | pcmp-bitflip | flip bit 0 at offset 4003585 | both | PASS | 1 | 1 |
| 256 | pcmp-bitflip | flip bit 0 at offset 5004481 | both | PASS | 1 | 1 |
| 257 | pcmp-bitflip | flip bit 0 at offset 6005377 | both | PASS | 1 | 1 |
| 258 | pcmp-bitflip | flip bit 0 at offset 7006273 | both | PASS | 1 | 1 |
| 259 | pcmp-bitflip | flip bit 0 at offset 8007170 | both | PASS | 1 | 1 |
| 260 | pcmp-bitflip | flip bit 0 at offset 9008066 | both | PASS | 1 | 1 |
| 261 | pcmp-bitflip | flip bit 0 at offset 10008962 | both | PASS | 1 | 1 |
| 262 | pcmp-bitflip | flip bit 0 at offset 11009859 | both | PASS | 1 | 1 |
| 263 | pcmp-bitflip | flip bit 0 at offset 12010755 | both | PASS | 1 | 1 |
| 264 | pcmp-bitflip | flip bit 0 at offset 13011651 | both | PASS | 1 | 1 |
| 265 | pcmp-bitflip | flip bit 0 at offset 14012547 | both | PASS | 1 | 1 |
| 266 | pcmp-bitflip | flip bit 0 at offset 15013444 | both | PASS | 1 | 1 |
| 267 | pcmp-bitflip | flip bit 0 at offset 16014340 | both | PASS | 1 | 1 |
| 268 | pcmp-bitflip | flip bit 0 at offset 17015236 | both | PASS | 1 | 1 |
| 269 | pcmp-bitflip | flip bit 0 at offset 18016132 | both | PASS | 1 | 1 |
| 270 | pcmp-bitflip | flip bit 0 at offset 19017029 | both | PASS | 1 | 1 |
| 271 | pcmp-bitflip | flip bit 0 at offset 20017925 | both | PASS | 1 | 1 |
| 272 | pcmp-bitflip | flip bit 0 at offset 21018821 | both | PASS | 1 | 1 |
| 273 | pcmp-bitflip | flip bit 0 at offset 22019718 | both | PASS | 1 | 1 |
| 274 | pcmp-bitflip | flip bit 0 at offset 23020614 | both | PASS | 1 | 1 |
| 275 | pcmp-bitflip | flip bit 0 at offset 24021510 | both | PASS | 1 | 1 |
| 276 | pcmp-bitflip | flip bit 0 at offset 25022406 | both | PASS | 1 | 1 |
| 277 | pcmp-bitflip | flip bit 0 at offset 26023303 | both | PASS | 1 | 1 |
| 278 | pcmp-bitflip | flip bit 0 at offset 27024199 | both | PASS | 1 | 1 |
| 279 | pcmp-bitflip | flip bit 0 at offset 28025095 | both | PASS | 1 | 1 |
| 280 | pcmp-bitflip | flip bit 0 at offset 29025991 | both | PASS | 1 | 1 |
| 281 | pcmp-bitflip | flip bit 0 at offset 30026888 | both | PASS | 1 | 1 |
| 282 | pcmp-bitflip | flip bit 0 at offset 31027784 | both | PASS | 1 | 1 |
| 283 | pcmp-bitflip | flip bit 0 at offset 32028680 | both | PASS | 1 | 1 |
| 284 | pcmp-bitflip | flip bit 0 at offset 33029576 | both | CAUGHT-V2 | 0 | 1 |
| 285 | pcmp-block | zero 4 KiB at 1/8 | both | PASS | 1 | 1 |
| 286 | pcmp-block | zero 4 KiB at 1/2 | both | PASS | 1 | 1 |
| 287 | pcmp-block | zero 4 KiB at end | both | PASS | 1 | 1 |
| 288 | pcmp-block | zero 1 MiB at 1/3 | both | PASS | 1 | 1 |
| 289 | pcmp-block | zero 1 MiB at 2/3 | both | PASS | 1 | 1 |
| 290 | pcmp-block | swap two 4096-byte blocks | both | PASS | 1 | 1 |
| 291 | pcmp-block | swap two 1048576-byte blocks | both | PASS | 1 | 1 |
| 292 | pcmp-block | duplicate a 4 KiB block over another | both | PASS | 1 | 1 |
| 293 | pcmp-block | reverse a 4 KiB block | both | PASS | 1 | 1 |
| 294 | pcmp-domain | endianness swap of 4 KiB at start | both | PASS | 1 | 1 |
| 295 | pcmp-domain | endianness swap of 4 KiB at middle | both | PASS | 1 | 1 |
| 296 | pcmp-domain | inject NaN 0x7FC00000 at 6605912 | both | PASS | 1 | 1 |
| 297 | pcmp-domain | inject -0.0 0x80000000 at 6605912 | both | PASS | 1 | 1 |
| 298 | pcmp-domain | inject +Inf 0x7F800000 at 6605912 | both | PASS | 1 | 1 |
| 299 | pcmp-domain | flip float sign bit at 6605912 | both | PASS | 1 | 1 |
| 300 | pcmp-domain | inject NaN 0x7FC00000 at 13211828 | both | PASS | 1 | 1 |
| 301 | pcmp-domain | inject -0.0 0x80000000 at 13211828 | both | PASS | 1 | 1 |
| 302 | pcmp-domain | inject +Inf 0x7F800000 at 13211828 | both | PASS | 1 | 1 |
| 303 | pcmp-domain | flip float sign bit at 13211828 | both | PASS | 1 | 1 |
| 304 | pcmp-domain | inject NaN 0x7FC00000 at 19817744 | both | PASS | 1 | 1 |
| 305 | pcmp-domain | inject -0.0 0x80000000 at 19817744 | both | PASS | 1 | 1 |
| 306 | pcmp-domain | inject +Inf 0x7F800000 at 19817744 | both | PASS | 1 | 1 |
| 307 | pcmp-domain | flip float sign bit at 19817744 | both | PASS | 1 | 1 |
| 308 | pcmp-domain | inject NaN 0x7FC00000 at 26423660 | both | PASS | 1 | 1 |
| 309 | pcmp-domain | inject -0.0 0x80000000 at 26423660 | both | PASS | 1 | 1 |
| 310 | pcmp-domain | inject +Inf 0x7F800000 at 26423660 | both | PASS | 1 | 1 |
| 311 | pcmp-domain | flip float sign bit at 26423660 | both | PASS | 1 | 1 |
| 312 | pcmp-domain | set middle byte to 0x00 | both | PASS | 1 | 1 |
| 313 | pcmp-domain | set middle byte to 0xFF | both | PASS | 1 | 1 |
| 314 | pcmp-length | truncate 1 bytes | both | PASS | 1 | 1 |
| 315 | pcmp-length | truncate 2 bytes | both | PASS | 1 | 1 |
| 316 | pcmp-length | truncate 4 bytes | both | PASS | 1 | 1 |
| 317 | pcmp-length | truncate 64 bytes | both | PASS | 1 | 1 |
| 318 | pcmp-length | truncate 4096 bytes | both | PASS | 1 | 1 |
| 319 | pcmp-length | truncate 1048576 bytes | both | PASS | 1 | 1 |
| 320 | pcmp-length | truncate 16514788 bytes | both | PASS | 1 | 1 |
| 321 | pcmp-length | truncate 33029513 bytes | both | PASS | 1 | 1 |
| 322 | pcmp-length | truncate 33029577 bytes | both | PASS | 1 | 1 |
| 323 | pcmp-length | append 1 zero byte | both | PASS | 1 | 1 |
| 324 | pcmp-length | append newline | both | PASS | 1 | 1 |
| 325 | pcmp-length | append 64 bytes 0x5A | both | PASS | 1 | 1 |
| 326 | pcmp-length | append 4096 zero bytes | both | PASS | 1 | 1 |
| 327 | pcmp-length | append own last 1 MiB | both | PASS | 1 | 1 |
| 328 | pcmp-length | prepend 1 bytes | both | PASS | 1 | 1 |
| 329 | pcmp-length | prepend 16 bytes | both | PASS | 1 | 1 |
| 330 | pcmp-length | prepend 4096 bytes | both | PASS | 1 | 1 |
| 331 | pcmp-whole | replace with random bytes, same size | both | PASS | 1 | 1 |
| 332 | pcmp-whole | replace with zeros, same size | both | PASS | 1 | 1 |
| 333 | pcmp-whole | replace with empty file | both | PASS | 1 | 1 |
| 334 | pcmp-whole | replace with the manifest text | both | PASS | 1 | 1 |
| 335 | pcmp-whole | foreign sorted file under the original's manifest | both | CAUGHT-V2 | 0 | 1 |
| 336 | pcmp-whole | foreign sorted file under the original's manifest (same size) | both | PASS | 1 | 1 |
| 337 | pcmp-fuzz | random multi-flip #0 | both | PASS | 1 | 1 |
| 338 | pcmp-fuzz | random multi-flip #1 | both | PASS | 1 | 1 |
| 339 | pcmp-fuzz | random multi-flip #2 | both | PASS | 1 | 1 |
| 340 | pcmp-fuzz | random multi-flip #3 | both | PASS | 1 | 1 |
| 341 | pcmp-fuzz | random multi-flip #4 | both | PASS | 1 | 1 |
| 342 | pcmp-fuzz | random multi-flip #5 | both | PASS | 1 | 1 |
| 343 | pcmp-fuzz | random multi-flip #6 | both | PASS | 1 | 1 |
| 344 | pcmp-fuzz | random multi-flip #7 | both | PASS | 1 | 1 |
| 345 | pcmp-fuzz | random multi-flip #8 | both | PASS | 1 | 1 |
| 346 | pcmp-fuzz | random multi-flip #9 | both | PASS | 1 | 1 |
| 347 | pcmp-fuzz | random multi-flip #10 | both | PASS | 1 | 1 |
| 348 | pcmp-fuzz | random multi-flip #11 | both | PASS | 1 | 1 |
| 349 | pcmp-fuzz | random multi-flip #12 | both | PASS | 1 | 1 |
| 350 | pcmp-fuzz | random multi-flip #13 | both | PASS | 1 | 1 |
| 351 | pcmp-fuzz | random multi-flip #14 | both | PASS | 1 | 1 |
| 352 | pcmp-fuzz | random multi-flip #15 | both | PASS | 1 | 1 |
| 353 | pcmp-fuzz | random multi-flip #16 | both | PASS | 1 | 1 |
| 354 | pcmp-fuzz | random multi-flip #17 | both | PASS | 1 | 1 |
| 355 | pcmp-fuzz | random multi-flip #18 | both | PASS | 1 | 1 |
| 356 | pcmp-fuzz | random multi-flip #19 | both | PASS | 1 | 1 |
| 357 | pcmp-fuzz | random multi-flip #20 | both | PASS | 1 | 1 |
| 358 | pcmp-fuzz | random multi-flip #21 | both | PASS | 1 | 1 |
| 359 | pcmp-fuzz | random multi-flip #22 | both | PASS | 1 | 1 |
| 360 | pcmp-fuzz | random multi-flip #23 | both | PASS | 1 | 1 |
| 361 | pcmp-fuzz | random multi-flip #24 | both | PASS | 1 | 1 |
| 362 | pcmp-fuzz | random multi-flip #25 | both | PASS | 1 | 1 |
| 363 | pcmp-fuzz | random multi-flip #26 | both | PASS | 1 | 1 |
| 364 | pcmp-fuzz | random multi-flip #27 | both | PASS | 1 | 1 |
| 365 | pcmp-fuzz | random multi-flip #28 | both | PASS | 1 | 1 |
| 366 | pcmp-fuzz | random multi-flip #29 | both | PASS | 1 | 1 |
| 367 | pcmp-fuzz | random multi-flip #30 | both | PASS | 1 | 1 |
| 368 | pcmp-fuzz | random multi-flip #31 | both | PASS | 1 | 1 |
| 369 | pcmp-fuzz | random multi-flip #32 | both | PASS | 1 | 1 |
| 370 | pcmp-fuzz | random multi-flip #33 | both | PASS | 1 | 1 |
| 371 | pcmp-fuzz | random multi-flip #34 | both | PASS | 1 | 1 |
| 372 | pcmp-fuzz | random multi-flip #35 | both | PASS | 1 | 1 |
| 373 | pcmp-fuzz | random multi-flip #36 | both | PASS | 1 | 1 |
| 374 | pcmp-fuzz | random multi-flip #37 | both | PASS | 1 | 1 |
| 375 | pcmp-fuzz | random multi-flip #38 | both | PASS | 1 | 1 |
| 376 | pcmp-fuzz | random multi-flip #39 | both | PASS | 1 | 1 |
| 377 | pcmp-fuzz | random multi-flip #40 | both | PASS | 1 | 1 |
| 378 | pcmp-fuzz | random multi-flip #41 | both | PASS | 1 | 1 |
| 379 | pcmp-fuzz | random multi-flip #42 | both | PASS | 1 | 1 |
| 380 | pcmp-fuzz | random multi-flip #43 | both | PASS | 1 | 1 |
| 381 | pcmp-fuzz | random multi-flip #44 | both | PASS | 1 | 1 |
| 382 | pcmp-fuzz | random multi-flip #45 | both | PASS | 1 | 1 |
| 383 | pcmp-fuzz | random multi-flip #46 | both | PASS | 1 | 1 |
| 384 | pcmp-fuzz | random multi-flip #47 | both | PASS | 1 | 1 |
| 385 | pcmp-fuzz | random multi-flip #48 | both | PASS | 1 | 1 |
| 386 | pcmp-fuzz | random multi-flip #49 | both | PASS | 1 | 1 |
| 387 | pcmp-fuzz | random multi-flip #50 | both | PASS | 1 | 1 |
| 388 | pcmp-fuzz | random multi-flip #51 | both | PASS | 1 | 1 |
| 389 | pcmp-fuzz | random multi-flip #52 | both | PASS | 1 | 1 |
| 390 | pcmp-fuzz | random multi-flip #53 | both | PASS | 1 | 1 |
| 391 | pcmp-fuzz | random multi-flip #54 | both | PASS | 1 | 1 |
| 392 | pcmp-fuzz | random multi-flip #55 | both | PASS | 1 | 1 |
| 393 | pcmp-fuzz | random multi-flip #56 | both | PASS | 1 | 1 |
| 394 | pcmp-fuzz | random multi-flip #57 | both | PASS | 1 | 1 |
| 395 | pcmp-fuzz | random multi-flip #58 | both | PASS | 1 | 1 |
| 396 | pcmp-fuzz | random multi-flip #59 | both | PASS | 1 | 1 |
| 397 | pcmp-fuzz | random multi-flip #60 | both | PASS | 1 | 1 |
| 398 | pcmp-fuzz | random multi-flip #61 | both | PASS | 1 | 1 |
| 399 | pcmp-fuzz | random multi-flip #62 | both | PASS | 1 | 1 |
| 400 | pcmp-fuzz | random multi-flip #63 | both | PASS | 1 | 1 |
| 401 | pcmp-fuzz | random multi-flip #64 | both | PASS | 1 | 1 |
| 402 | pcmp-fuzz | random multi-flip #65 | both | PASS | 1 | 1 |
| 403 | pcmp-fuzz | random multi-flip #66 | both | PASS | 1 | 1 |
| 404 | pcmp-fuzz | random multi-flip #67 | both | PASS | 1 | 1 |
| 405 | pcmp-fuzz | random multi-flip #68 | both | PASS | 1 | 1 |
| 406 | pcmp-fuzz | random multi-flip #69 | both | PASS | 1 | 1 |
| 407 | pcmp-fuzz | random multi-flip #70 | both | PASS | 1 | 1 |
| 408 | pcmp-fuzz | random multi-flip #71 | both | PASS | 1 | 1 |
| 409 | pcmp-fuzz | random multi-flip #72 | both | PASS | 1 | 1 |
| 410 | pcmp-fuzz | random multi-flip #73 | both | PASS | 1 | 1 |
| 411 | pcmp-fuzz | random multi-flip #74 | both | PASS | 1 | 1 |
| 412 | pcmp-fuzz | random multi-flip #75 | both | PASS | 1 | 1 |
| 413 | pcmp-fuzz | random multi-flip #76 | both | PASS | 1 | 1 |
| 414 | pcmp-fuzz | random multi-flip #77 | both | PASS | 1 | 1 |
| 415 | pcmp-fuzz | random multi-flip #78 | both | PASS | 1 | 1 |
| 416 | pcmp-fuzz | random multi-flip #79 | both | PASS | 1 | 1 |
| 417 | pcmp-fuzz | random multi-flip #80 | both | PASS | 1 | 1 |
| 418 | pcmp-fuzz | random multi-flip #81 | both | PASS | 1 | 1 |
| 419 | pcmp-fuzz | random multi-flip #82 | both | PASS | 1 | 1 |
| 420 | pcmp-fuzz | random multi-flip #83 | both | PASS | 1 | 1 |
| 421 | pcmp-fuzz | random multi-flip #84 | both | PASS | 1 | 1 |
| 422 | pcmp-fuzz | random multi-flip #85 | both | PASS | 1 | 1 |
| 423 | pcmp-fuzz | random multi-flip #86 | both | PASS | 1 | 1 |
| 424 | pcmp-fuzz | random multi-flip #87 | both | PASS | 1 | 1 |
| 425 | pcmp-fuzz | random multi-flip #88 | both | PASS | 1 | 1 |
| 426 | pcmp-fuzz | random multi-flip #89 | both | PASS | 1 | 1 |
| 427 | pcmp-fuzz | random multi-flip #90 | both | PASS | 1 | 1 |
| 428 | pcmp-fuzz | random multi-flip #91 | both | PASS | 1 | 1 |
| 429 | pcmp-fuzz | random multi-flip #92 | both | PASS | 1 | 1 |
| 430 | pcmp-fuzz | random multi-flip #93 | both | PASS | 1 | 1 |
| 431 | pcmp-fuzz | random multi-flip #94 | both | PASS | 1 | 1 |
| 432 | pcmp-fuzz | random multi-flip #95 | both | PASS | 1 | 1 |
| 433 | pcmp-fuzz | random multi-flip #96 | both | PASS | 1 | 1 |
| 434 | pcmp-fuzz | random multi-flip #97 | both | PASS | 1 | 1 |
| 435 | pcmp-fuzz | random multi-flip #98 | both | PASS | 1 | 1 |
| 436 | pcmp-fuzz | random multi-flip #99 | both | PASS | 1 | 1 |
| 437 | pcmp-fuzz | random multi-flip #100 | both | PASS | 1 | 1 |
| 438 | pcmp-fuzz | random multi-flip #101 | both | PASS | 1 | 1 |
| 439 | pcmp-fuzz | random multi-flip #102 | both | PASS | 1 | 1 |
| 440 | pcmp-fuzz | random multi-flip #103 | both | PASS | 1 | 1 |
| 441 | pcmp-fuzz | random multi-flip #104 | both | PASS | 1 | 1 |
| 442 | pcmp-fuzz | random multi-flip #105 | both | PASS | 1 | 1 |
| 443 | pcmp-fuzz | random multi-flip #106 | both | PASS | 1 | 1 |
| 444 | pcmp-fuzz | random multi-flip #107 | both | PASS | 1 | 1 |
| 445 | pcmp-fuzz | random multi-flip #108 | both | PASS | 1 | 1 |
| 446 | pcmp-fuzz | random multi-flip #109 | both | PASS | 1 | 1 |
| 447 | pcmp-fuzz | random multi-flip #110 | both | PASS | 1 | 1 |
| 448 | pcmp-fuzz | random multi-flip #111 | both | PASS | 1 | 1 |
| 449 | pcmp-fuzz | random multi-flip #112 | both | PASS | 1 | 1 |
| 450 | pcmp-fuzz | random multi-flip #113 | both | PASS | 1 | 1 |
| 451 | pcmp-fuzz | random multi-flip #114 | both | PASS | 1 | 1 |
| 452 | pcmp-fuzz | random multi-flip #115 | both | PASS | 1 | 1 |
| 453 | pcmp-fuzz | random multi-flip #116 | both | PASS | 1 | 1 |
| 454 | pcmp-fuzz | random multi-flip #117 | both | PASS | 1 | 1 |
| 455 | pcmp-fuzz | random multi-flip #118 | both | PASS | 1 | 1 |
| 456 | pcmp-fuzz | random multi-flip #119 | both | PASS | 1 | 1 |
| 457 | pcmp-fuzz | random multi-flip #120 | both | PASS | 1 | 1 |
| 458 | pcmp-fuzz | random multi-flip #121 | both | PASS | 1 | 1 |
| 459 | pcmp-fuzz | random multi-flip #122 | both | PASS | 1 | 1 |
| 460 | pcmp-fuzz | random multi-flip #123 | both | PASS | 1 | 1 |
| 461 | pcmp-fuzz | random multi-flip #124 | both | PASS | 1 | 1 |
| 462 | pcmp-fuzz | random multi-flip #125 | both | PASS | 1 | 1 |
| 463 | pcmp-fuzz | random multi-flip #126 | both | PASS | 1 | 1 |
| 464 | pcmp-fuzz | random multi-flip #127 | both | PASS | 1 | 1 |
| 465 | pcmp-fuzz | random multi-flip #128 | both | PASS | 1 | 1 |
| 466 | pcmp-fuzz | random multi-flip #129 | both | PASS | 1 | 1 |
| 467 | pcmp-fuzz | random multi-flip #130 | both | PASS | 1 | 1 |
| 468 | pcmp-fuzz | random multi-flip #131 | both | PASS | 1 | 1 |
| 469 | pcmp-fuzz | random multi-flip #132 | both | PASS | 1 | 1 |
| 470 | pcmp-fuzz | random multi-flip #133 | both | PASS | 1 | 1 |
| 471 | pcmp-fuzz | random multi-flip #134 | both | PASS | 1 | 1 |
| 472 | pcmp-fuzz | random multi-flip #135 | both | PASS | 1 | 1 |
| 473 | pcmp-fuzz | random multi-flip #136 | both | PASS | 1 | 1 |
| 474 | pcmp-fuzz | random multi-flip #137 | both | PASS | 1 | 1 |
| 475 | pcmp-fuzz | random multi-flip #138 | both | PASS | 1 | 1 |
| 476 | pcmp-fuzz | random multi-flip #139 | both | PASS | 1 | 1 |
| 477 | pcmp-fuzz | random multi-flip #140 | both | PASS | 1 | 1 |
| 478 | pcmp-fuzz | random multi-flip #141 | both | PASS | 1 | 1 |
| 479 | pcmp-fuzz | random multi-flip #142 | both | PASS | 1 | 1 |
| 480 | pcmp-fuzz | random multi-flip #143 | both | PASS | 1 | 1 |
| 481 | pcmp-fuzz | random multi-flip #144 | both | PASS | 1 | 1 |
| 482 | pcmp-fuzz | random multi-flip #145 | both | PASS | 1 | 1 |
| 483 | pcmp-fuzz | random multi-flip #146 | both | PASS | 1 | 1 |
| 484 | pcmp-fuzz | random multi-flip #147 | both | PASS | 1 | 1 |
| 485 | pcmp-fuzz | random multi-flip #148 | both | PASS | 1 | 1 |
| 486 | pcmp-fuzz | random multi-flip #149 | both | PASS | 1 | 1 |
| 487 | pcmp-header-fuzz | header fuzz #0 | both | PASS | 1 | 1 |
| 488 | pcmp-header-fuzz | header fuzz #1 | both | PASS | 1 | 1 |
| 489 | pcmp-header-fuzz | header fuzz #2 | both | PASS | 1 | 1 |
| 490 | pcmp-header-fuzz | header fuzz #3 | both | PASS | 1 | 1 |
| 491 | pcmp-header-fuzz | header fuzz #4 | both | CAUGHT-V2 | 0 | 1 |
| 492 | pcmp-header-fuzz | header fuzz #5 | both | PASS | 1 | 1 |
| 493 | pcmp-header-fuzz | header fuzz #6 | both | PASS | 1 | 1 |
| 494 | pcmp-header-fuzz | header fuzz #7 | both | PASS | 1 | 1 |
| 495 | pcmp-header-fuzz | header fuzz #8 | both | PASS | 1 | 1 |
| 496 | pcmp-header-fuzz | header fuzz #9 | both | PASS | 1 | 1 |
| 497 | pcmp-header-fuzz | header fuzz #10 | both | PASS | 1 | 1 |
| 498 | pcmp-header-fuzz | header fuzz #11 | both | PASS | 1 | 1 |
| 499 | pcmp-header-fuzz | header fuzz #12 | both | PASS | 1 | 1 |
| 500 | pcmp-header-fuzz | header fuzz #13 | both | PASS | 1 | 1 |
| 501 | pcmp-header-fuzz | header fuzz #14 | both | PASS | 1 | 1 |
| 502 | pcmp-header-fuzz | header fuzz #15 | both | PASS | 1 | 1 |
| 503 | pcmp-header-fuzz | header fuzz #16 | both | PASS | 1 | 1 |
| 504 | pcmp-header-fuzz | header fuzz #17 | both | PASS | 1 | 1 |
| 505 | pcmp-header-fuzz | header fuzz #18 | both | PASS | 1 | 1 |
| 506 | pcmp-header-fuzz | header fuzz #19 | both | PASS | 1 | 1 |
| 507 | pcmp-header-fuzz | header fuzz #20 | both | PASS | 1 | 1 |
| 508 | pcmp-header-fuzz | header fuzz #21 | both | PASS | 1 | 1 |
| 509 | pcmp-header-fuzz | header fuzz #22 | both | PASS | 1 | 1 |
| 510 | pcmp-header-fuzz | header fuzz #23 | both | PASS | 1 | 1 |
| 511 | pcmp-header-fuzz | header fuzz #24 | both | PASS | 1 | 1 |
| 512 | pcmp-header-fuzz | header fuzz #25 | both | PASS | 1 | 1 |
| 513 | pcmp-header-fuzz | header fuzz #26 | both | PASS | 1 | 1 |
| 514 | pcmp-header-fuzz | header fuzz #27 | both | PASS | 1 | 1 |
| 515 | pcmp-header-fuzz | header fuzz #28 | both | PASS | 1 | 1 |
| 516 | pcmp-header-fuzz | header fuzz #29 | both | PASS | 1 | 1 |
| 517 | pcmp-header-fuzz | header fuzz #30 | both | PASS | 1 | 1 |
| 518 | pcmp-header-fuzz | header fuzz #31 | both | PASS | 1 | 1 |
| 519 | pcmp-header-fuzz | header fuzz #32 | both | PASS | 1 | 1 |
| 520 | pcmp-header-fuzz | header fuzz #33 | both | PASS | 1 | 1 |
| 521 | pcmp-header-fuzz | header fuzz #34 | both | PASS | 1 | 1 |
| 522 | pcmp-header-fuzz | header fuzz #35 | both | PASS | 1 | 1 |
| 523 | pcmp-header-fuzz | header fuzz #36 | both | PASS | 1 | 1 |
| 524 | pcmp-header-fuzz | header fuzz #37 | both | PASS | 1 | 1 |
| 525 | pcmp-header-fuzz | header fuzz #38 | both | PASS | 1 | 1 |
| 526 | pcmp-header-fuzz | header fuzz #39 | both | PASS | 1 | 1 |
| 527 | pcmp-header-fuzz | header fuzz #40 | both | PASS | 1 | 1 |
| 528 | pcmp-header-fuzz | header fuzz #41 | both | PASS | 1 | 1 |
| 529 | pcmp-header-fuzz | header fuzz #42 | both | PASS | 1 | 1 |
| 530 | pcmp-header-fuzz | header fuzz #43 | both | PASS | 1 | 1 |
| 531 | pcmp-header-fuzz | header fuzz #44 | both | PASS | 1 | 1 |
| 532 | pcmp-header-fuzz | header fuzz #45 | both | PASS | 1 | 1 |
| 533 | pcmp-header-fuzz | header fuzz #46 | both | PASS | 1 | 1 |
| 534 | pcmp-header-fuzz | header fuzz #47 | both | PASS | 1 | 1 |
| 535 | pcmp-header-fuzz | header fuzz #48 | both | CAUGHT-V2 | 0 | 1 |
| 536 | pcmp-header-fuzz | header fuzz #49 | both | PASS | 1 | 1 |
| 537 | pcmp-header-fuzz | header fuzz #50 | both | PASS | 1 | 1 |
| 538 | pcmp-header-fuzz | header fuzz #51 | both | PASS | 1 | 1 |
| 539 | pcmp-header-fuzz | header fuzz #52 | both | PASS | 1 | 1 |
| 540 | pcmp-header-fuzz | header fuzz #53 | both | PASS | 1 | 1 |
| 541 | pcmp-header-fuzz | header fuzz #54 | both | PASS | 1 | 1 |
| 542 | pcmp-header-fuzz | header fuzz #55 | both | PASS | 1 | 1 |
| 543 | pcmp-header-fuzz | header fuzz #56 | both | PASS | 1 | 1 |
| 544 | pcmp-header-fuzz | header fuzz #57 | both | PASS | 1 | 1 |
| 545 | pcmp-header-fuzz | header fuzz #58 | both | PASS | 1 | 1 |
| 546 | pcmp-header-fuzz | header fuzz #59 | both | PASS | 1 | 1 |
| 547 | pcmp-header-fuzz | header fuzz #60 | both | PASS | 1 | 1 |
| 548 | pcmp-header-fuzz | header fuzz #61 | both | PASS | 1 | 1 |
| 549 | pcmp-header-fuzz | header fuzz #62 | both | PASS | 1 | 1 |
| 550 | pcmp-header-fuzz | header fuzz #63 | both | PASS | 1 | 1 |
| 551 | pcmp-header-fuzz | header fuzz #64 | both | PASS | 1 | 1 |
| 552 | pcmp-header-fuzz | header fuzz #65 | both | PASS | 1 | 1 |
| 553 | pcmp-header-fuzz | header fuzz #66 | both | PASS | 1 | 1 |
| 554 | pcmp-header-fuzz | header fuzz #67 | both | PASS | 1 | 1 |
| 555 | pcmp-header-fuzz | header fuzz #68 | both | PASS | 1 | 1 |
| 556 | pcmp-header-fuzz | header fuzz #69 | both | PASS | 1 | 1 |
| 557 | pcmp-header-fuzz | header fuzz #70 | both | PASS | 1 | 1 |
| 558 | pcmp-header-fuzz | header fuzz #71 | both | PASS | 1 | 1 |
| 559 | pcmp-header-fuzz | header fuzz #72 | both | PASS | 1 | 1 |
| 560 | pcmp-header-fuzz | header fuzz #73 | both | PASS | 1 | 1 |
| 561 | pcmp-header-fuzz | header fuzz #74 | both | PASS | 1 | 1 |
| 562 | pcmp-header-fuzz | header fuzz #75 | both | PASS | 1 | 1 |
| 563 | pcmp-header-fuzz | header fuzz #76 | both | PASS | 1 | 1 |
| 564 | pcmp-header-fuzz | header fuzz #77 | both | PASS | 1 | 1 |
| 565 | pcmp-header-fuzz | header fuzz #78 | both | PASS | 1 | 1 |
| 566 | pcmp-header-fuzz | header fuzz #79 | both | PASS | 1 | 1 |
| 567 | pcmp-header-fuzz | header fuzz #80 | both | PASS | 1 | 1 |
| 568 | pcmp-header-fuzz | header fuzz #81 | both | PASS | 1 | 1 |
| 569 | pcmp-header-fuzz | header fuzz #82 | both | PASS | 1 | 1 |
| 570 | pcmp-header-fuzz | header fuzz #83 | both | PASS | 1 | 1 |
| 571 | pcmp-header-fuzz | header fuzz #84 | both | PASS | 1 | 1 |
| 572 | pcmp-header-fuzz | header fuzz #85 | both | PASS | 1 | 1 |
| 573 | pcmp-header-fuzz | header fuzz #86 | both | PASS | 1 | 1 |
| 574 | pcmp-header-fuzz | header fuzz #87 | both | PASS | 1 | 1 |
| 575 | pcmp-header-fuzz | header fuzz #88 | both | PASS | 1 | 1 |
| 576 | pcmp-header-fuzz | header fuzz #89 | both | PASS | 1 | 1 |
| 577 | pcmp-header-fuzz | header fuzz #90 | both | PASS | 1 | 1 |
| 578 | pcmp-header-fuzz | header fuzz #91 | both | PASS | 1 | 1 |
| 579 | pcmp-header-fuzz | header fuzz #92 | both | PASS | 1 | 1 |
| 580 | pcmp-header-fuzz | header fuzz #93 | both | PASS | 1 | 1 |
| 581 | pcmp-header-fuzz | header fuzz #94 | both | PASS | 1 | 1 |
| 582 | pcmp-header-fuzz | header fuzz #95 | both | PASS | 1 | 1 |
| 583 | pcmp-header-fuzz | header fuzz #96 | both | PASS | 1 | 1 |
| 584 | pcmp-header-fuzz | header fuzz #97 | both | PASS | 1 | 1 |
| 585 | pcmp-header-fuzz | header fuzz #98 | both | PASS | 1 | 1 |
| 586 | pcmp-header-fuzz | header fuzz #99 | both | PASS | 1 | 1 |
| 587 | manifest-fuzz | random manifest byte xors #0 | both | CAUGHT-V2 | 0 | 1 |
| 588 | manifest-fuzz | random manifest byte xors #1 | both | CAUGHT-V2 | 0 | 1 |
| 589 | manifest-fuzz | random manifest byte xors #2 | both | CAUGHT-V2 | 0 | 1 |
| 590 | manifest-fuzz | random manifest byte xors #3 | both | CAUGHT-V2 | 0 | 1 |
| 591 | manifest-fuzz | random manifest byte xors #4 | both | CAUGHT-V2 | 0 | 1 |
| 592 | manifest-fuzz | random manifest byte xors #5 | both | CAUGHT-V2 | 0 | 1 |
| 593 | manifest-fuzz | random manifest byte xors #6 | both | CAUGHT-V2 | 0 | 1 |
| 594 | manifest-fuzz | random manifest byte xors #7 | both | CAUGHT-V2 | 0 | 1 |
| 595 | manifest-fuzz | random manifest byte xors #8 | both | CAUGHT-V2 | 0 | 1 |
| 596 | manifest-fuzz | random manifest byte xors #9 | both | CAUGHT-V2 | 0 | 1 |
| 597 | manifest-fuzz | random manifest byte xors #10 | both | CAUGHT-V2 | 0 | 1 |
| 598 | manifest-fuzz | random manifest byte xors #11 | both | CAUGHT-V2 | 0 | 1 |
| 599 | manifest-fuzz | random manifest byte xors #12 | both | CAUGHT-V2 | 0 | 1 |
| 600 | manifest-fuzz | random manifest byte xors #13 | both | CAUGHT-V2 | 0 | 1 |
| 601 | manifest-fuzz | random manifest byte xors #14 | both | CAUGHT-V2 | 0 | 1 |
| 602 | manifest-fuzz | random manifest byte xors #15 | both | CAUGHT-V2 | 0 | 1 |
| 603 | manifest-fuzz | random manifest byte xors #16 | both | CAUGHT-V2 | 0 | 1 |
| 604 | manifest-fuzz | random manifest byte xors #17 | both | CAUGHT-V2 | 0 | 1 |
| 605 | manifest-fuzz | random manifest byte xors #18 | both | CAUGHT-V2 | 0 | 1 |
| 606 | manifest-fuzz | random manifest byte xors #19 | both | CAUGHT-V2 | 0 | 1 |
| 607 | manifest-fuzz | random manifest byte xors #20 | both | CAUGHT-V2 | 0 | 1 |
| 608 | manifest-fuzz | random manifest byte xors #21 | both | CAUGHT-V2 | 0 | 1 |
| 609 | manifest-fuzz | random manifest byte xors #22 | both | CAUGHT-V2 | 0 | 1 |
| 610 | manifest-fuzz | random manifest byte xors #23 | both | CAUGHT-V2 | 0 | 1 |
| 611 | manifest-fuzz | random manifest byte xors #24 | both | CAUGHT-V2 | 0 | 1 |
| 612 | manifest-fuzz | random manifest byte xors #25 | both | CAUGHT-V2 | 0 | 1 |
| 613 | manifest-fuzz | random manifest byte xors #26 | both | CAUGHT-V2 | 0 | 1 |
| 614 | manifest-fuzz | random manifest byte xors #27 | both | CAUGHT-V2 | 0 | 1 |
| 615 | manifest-fuzz | random manifest byte xors #28 | both | CAUGHT-V2 | 0 | 1 |
| 616 | manifest-fuzz | random manifest byte xors #29 | both | CAUGHT-V2 | 0 | 1 |
| 617 | manifest-fuzz | random manifest byte xors #30 | both | CAUGHT-V2 | 0 | 1 |
| 618 | manifest-fuzz | random manifest byte xors #31 | both | CAUGHT-V2 | 0 | 1 |
| 619 | manifest-fuzz | random manifest byte xors #32 | both | CAUGHT-V2 | 0 | 1 |
| 620 | manifest-fuzz | random manifest byte xors #33 | both | CAUGHT-V2 | 0 | 1 |
| 621 | manifest-fuzz | random manifest byte xors #34 | both | CAUGHT-V2 | 0 | 1 |
| 622 | manifest-fuzz | random manifest byte xors #35 | both | CAUGHT-V2 | 0 | 1 |
| 623 | manifest-fuzz | random manifest byte xors #36 | both | CAUGHT-V2 | 0 | 1 |
| 624 | manifest-fuzz | random manifest byte xors #37 | both | CAUGHT-V2 | 0 | 1 |
| 625 | manifest-fuzz | random manifest byte xors #38 | both | CAUGHT-V2 | 0 | 1 |
| 626 | manifest-fuzz | random manifest byte xors #39 | both | CAUGHT-V2 | 0 | 1 |
| 627 | manifest-fuzz | random manifest byte xors #40 | both | CAUGHT-V2 | 0 | 1 |
| 628 | manifest-fuzz | random manifest byte xors #41 | both | CAUGHT-V2 | 0 | 1 |
| 629 | manifest-fuzz | random manifest byte xors #42 | both | CAUGHT-V2 | 0 | 1 |
| 630 | manifest-fuzz | random manifest byte xors #43 | both | CAUGHT-V2 | 0 | 1 |
| 631 | manifest-fuzz | random manifest byte xors #44 | both | CAUGHT-V2 | 0 | 1 |
| 632 | manifest-fuzz | random manifest byte xors #45 | both | CAUGHT-V2 | 0 | 1 |
| 633 | manifest-fuzz | random manifest byte xors #46 | both | CAUGHT-V2 | 0 | 1 |
| 634 | manifest-fuzz | random manifest byte xors #47 | both | CAUGHT-V2 | 0 | 1 |
| 635 | manifest-fuzz | random manifest byte xors #48 | both | CAUGHT-V2 | 0 | 1 |
| 636 | manifest-fuzz | random manifest byte xors #49 | both | CAUGHT-V2 | 0 | 1 |
| 637 | manifest-fuzz | random manifest byte xors #50 | both | CAUGHT-V2 | 0 | 1 |
| 638 | manifest-fuzz | random manifest byte xors #51 | both | CAUGHT-V2 | 0 | 1 |
| 639 | manifest-fuzz | random manifest byte xors #52 | both | CAUGHT-V2 | 0 | 1 |
| 640 | manifest-fuzz | random manifest byte xors #53 | both | CAUGHT-V2 | 0 | 1 |
| 641 | manifest-fuzz | random manifest byte xors #54 | both | CAUGHT-V2 | 0 | 1 |
| 642 | manifest-fuzz | random manifest byte xors #55 | both | CAUGHT-V2 | 0 | 1 |
| 643 | manifest-fuzz | random manifest byte xors #56 | both | CAUGHT-V2 | 0 | 1 |
| 644 | manifest-fuzz | random manifest byte xors #57 | both | CAUGHT-V2 | 0 | 1 |
| 645 | manifest-fuzz | random manifest byte xors #58 | both | CAUGHT-V2 | 0 | 1 |
| 646 | manifest-fuzz | random manifest byte xors #59 | both | CAUGHT-V2 | 0 | 1 |
| 647 | manifest-fuzz | random manifest byte xors #60 | both | CAUGHT-V2 | 0 | 1 |
| 648 | manifest-fuzz | random manifest byte xors #61 | both | CAUGHT-V2 | 0 | 1 |
| 649 | manifest-fuzz | random manifest byte xors #62 | both | CAUGHT-V2 | 0 | 1 |
| 650 | manifest-fuzz | random manifest byte xors #63 | both | CAUGHT-V2 | 0 | 1 |
| 651 | manifest-fuzz | random manifest byte xors #64 | both | CAUGHT-V2 | 0 | 1 |
| 652 | manifest-fuzz | random manifest byte xors #65 | both | CAUGHT-V2 | 0 | 1 |
| 653 | manifest-fuzz | random manifest byte xors #66 | both | CAUGHT-V2 | 0 | 1 |
| 654 | manifest-fuzz | random manifest byte xors #67 | both | CAUGHT-V2 | 0 | 1 |
| 655 | manifest-fuzz | random manifest byte xors #68 | both | CAUGHT-V2 | 0 | 1 |
| 656 | manifest-fuzz | random manifest byte xors #69 | both | CAUGHT-V2 | 0 | 1 |
| 657 | manifest-fuzz | random manifest byte xors #70 | both | CAUGHT-V2 | 0 | 1 |
| 658 | manifest-fuzz | random manifest byte xors #71 | both | CAUGHT-V2 | 0 | 1 |
| 659 | manifest-fuzz | random manifest byte xors #72 | both | CAUGHT-V2 | 0 | 1 |
| 660 | manifest-fuzz | random manifest byte xors #73 | both | CAUGHT-V2 | 0 | 1 |
| 661 | manifest-fuzz | random manifest byte xors #74 | both | CAUGHT-V2 | 0 | 1 |
| 662 | consistency | verify: 6 parallel runs | info | ACCEPTED | 0 | - |
| 663 | consistency | verify_v2: 6 parallel runs | info | ACCEPTED | 0 | - |

## Appendix B. Command log

```
[Phase 1] Generate dataset (float32)  |  $ time /usr/bin/python3 dataset_gen.py --name acme_corp --seed 20260602 --size-mb 128.0 --out acme_corp.bin  |  rc 0  real 29.105s  2026-12-02T19:51:59Z
```

```
[Phase 1] SPCMP sort  |  $ time ./spcmp sort acme_corp.bin  |  rc 0  real 3.145s  2026-12-02T19:52:02Z
[SORT] Completed: file created: acme_corp.sorted.pcmp
```

```
[Phase 1] Keygen  |  $ time ./pcmp_sign keygen --private-key priv.pem --public-key pub.pem  |  rc 0  real 0.623s  2026-12-02T19:52:03Z
Choose a passphrase for the private key: 
Confirm passphrase: 
Private key: priv.pem (encrypted; keep secret)
Public key:  pub.pem (distribute through a trusted channel)

[auto-answered 2 passphrase prompt(s)]
```

```
[Phase 1] Sign (default digest)  |  $ time ./pcmp_sign sign acme_corp.sorted.pcmp --private-key priv.pem --key-id testkey  |  rc 0  real 0.619s  2026-12-02T19:52:04Z
Private-key passphrase: 
Signed artifact: acme_corp.sorted.pcmp
SHA-256:        0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f
Key ID:         testkey
Manifest:       acme_corp.sorted.pcmp.manifest.json

[auto-answered 1 passphrase prompt(s)]
```

```
[Phase 1] Sign (blake3 digest)  |  $ time ./pcmp_sign sign acme_corp.sorted.pcmp --private-key priv.pem --key-id testkey --digest blake3  |  rc 1  real 0.565s  2026-12-02T19:52:04Z
Private-key passphrase: 
ERROR: manifest already exists (use --force to replace): acme_corp.sorted.pcmp.manifest.json

[auto-answered 1 passphrase prompt(s)]
```

```
[Phase 1] Re-sign (default digest) to leave a valid signed state  |  $ time ./pcmp_sign sign acme_corp.sorted.pcmp --private-key priv.pem --key-id testkey  |  rc 1  real 0.626s  2026-12-02T19:52:05Z
Private-key passphrase: 
ERROR: manifest already exists (use --force to replace): acme_corp.sorted.pcmp.manifest.json

[auto-answered 1 passphrase prompt(s)]
```

```
[Phase 1] sha256sum original  |  $ time sha256sum acme_corp.bin  |  rc 0  real 0.424s  2026-12-02T19:52:05Z
22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44  acme_corp.bin
```

```
[Phase 1] zstd -19  |  $ time zstd -19 -f -k acme_corp.bin  |  rc 0  real 177.261s  2026-12-02T19:55:03Z

[stderr]
acme_corp.bin        :  9.57%   (   128 MiB =>   12.3 MiB, acme_corp.bin.zst)
```

```
[Phase 1] Byte-shuffle (4 byte planes)  |  $ python: b[0::4]+b[1::4]+b[2::4]+b[3::4]  |  rc 0  real 0.557s  2026-12-02T19:55:03Z
```

```
[Phase 1] shuffle + zstd -19  |  $ time zstd -19 -f -k acme_corp.shuf.bin  |  rc 0  real 111.730s  2026-12-02T19:56:55Z

[stderr]
acme_corp.shuf.bin   :  9.64%   (   128 MiB =>   12.3 MiB, acme_corp.shuf.bin.zst)
```

```
[Phase 1] ls -lh  |  $ ls -lh acme_corp.bin acme_corp.bin.zst acme_corp.shuf.bin acme_corp.shuf.bin.zst acme_corp.sorted.pcmp acme_corp.sorted.pcmp.manifest.json pub.pem sign_machine1.json  |  rc 0  real -s  2026-12-02T19:56:55Z
-rw-r--r-- 1 root root 129M Dec  2 19:51 acme_corp.bin
-rw-r--r-- 1 root root  13M Dec  2 19:51 acme_corp.bin.zst
-rw-r--r-- 1 root root 129M Dec  2 19:55 acme_corp.shuf.bin
-rw-r--r-- 1 root root  13M Dec  2 19:55 acme_corp.shuf.bin.zst
-rw-r--r-- 1 root root  32M Dec  2 19:52 acme_corp.sorted.pcmp
-rw-r--r-- 1 root root  470 Dec  2 19:52 acme_corp.sorted.pcmp.manifest.json
-rw-r--r-- 1 root root  113 Dec  2 19:52 pub.pem
-rw-r--r-- 1 root root 1.6K Dec  2 19:52 sign_machine1.json
```

```
[Phase 1] ls -lh (after cleanup)  |  $ ls -lh acme_corp.sorted.pcmp acme_corp.sorted.pcmp.manifest.json pub.pem priv.pem sign_machine1.json  |  rc 0  real -s  2026-12-02T19:56:55Z
-rw-r--r-- 1 root root  32M Dec  2 19:52 acme_corp.sorted.pcmp
-rw-r--r-- 1 root root  470 Dec  2 19:52 acme_corp.sorted.pcmp.manifest.json
-rw------- 1 root root  302 Dec  2 19:52 priv.pem
-rw-r--r-- 1 root root  113 Dec  2 19:52 pub.pem
-rw-r--r-- 1 root root 1.6K Dec  2 19:52 sign_machine1.json
```

```
[Phase 2] verify (baseline)  |  $ time ./verify acme_corp.sorted.pcmp --info  |  rc 0  real 0.182s  2026-12-02T20:21:49Z

=== acme_corp.sorted.pcmp ===
file                        : acme_corp.sorted.pcmp
valid                       : True
error                       : None
magic                       : PCMP
version                     : 3
order                       : 0
n                           : 33554437
ordering_ok                 : True
ordering_violation_index    : None
permutation_ok              : True
cvd_ok                      : True
cvd_violation_index         : None
cvd_violation_reason        : None
meta_ok                     : True
proof_type                  : 3
ordering_mode               : 0
chunk_bytes                 : 65536
total_n                     : 33554437
num_chunks                  : 513
stored_commitment_root      : 6f48606fdccc8039757d40bbce56f6d1da2d736e7f2b1de74c8a37ef779b64f4
computed_commitment_root    : 6f48606fdccc8039757d40bbce56f6d1da2d736e7f2b1de74c8a37ef779b64f4
commitment_match            : True
merkle_match                : True
footer_magic                : 0x50434d50
footer_version              : 3
```

```
[Phase 2] verify_v2 (baseline)  |  $ time ./verify_v2 acme_corp.sorted.pcmp --public-key pub.pem --expected-key-id testkey --info  |  rc 0  real 0.204s  2026-12-02T20:21:49Z
Artifact:                    acme_corp.sorted.pcmp
Artifact authentication:     PASS
  Signature:                 PASS
  Exact-byte SHA-256:        PASS
  Key ID:                    testkey
SPCMP logical verification:  PASS
Combined result:             ACCEPT
```

```
[Phase 2] verify (post-restore)  |  $ time ./verify acme_corp.sorted.pcmp --info  |  rc 0  real 0.149s  2026-12-02T20:24:41Z

=== acme_corp.sorted.pcmp ===
file                        : acme_corp.sorted.pcmp
valid                       : True
error                       : None
magic                       : PCMP
version                     : 3
order                       : 0
n                           : 33554437
ordering_ok                 : True
ordering_violation_index    : None
permutation_ok              : True
cvd_ok                      : True
cvd_violation_index         : None
cvd_violation_reason        : None
meta_ok                     : True
proof_type                  : 3
ordering_mode               : 0
chunk_bytes                 : 65536
total_n                     : 33554437
num_chunks                  : 513
stored_commitment_root      : 6f48606fdccc8039757d40bbce56f6d1da2d736e7f2b1de74c8a37ef779b64f4
computed_commitment_root    : 6f48606fdccc8039757d40bbce56f6d1da2d736e7f2b1de74c8a37ef779b64f4
commitment_match            : True
merkle_match                : True
footer_magic                : 0x50434d50
footer_version              : 3
```

```
[Phase 2] verify_v2 (post-restore)  |  $ time ./verify_v2 acme_corp.sorted.pcmp --public-key pub.pem --expected-key-id testkey --info  |  rc 0  real 0.283s  2026-12-02T20:24:41Z
Artifact:                    acme_corp.sorted.pcmp
Artifact authentication:     PASS
  Signature:                 PASS
  Exact-byte SHA-256:        PASS
  Key ID:                    testkey
SPCMP logical verification:  PASS
Combined result:             ACCEPT
```

```
[Phase 2] SPCMP unsort  |  $ time ./spcmp unsort acme_corp  |  rc 0  real 1.612s  2026-12-02T20:24:43Z
[UNSORT] Completed: file created: acme_corp.unsorted.bin
```

```
[Phase 2] sha256sum unsorted  |  $ time sha256sum acme_corp.unsorted.bin  |  rc 0  real 0.096s  2026-12-02T20:24:43Z
22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44  acme_corp.unsorted.bin
```

```
[Phase 2] SPCMP sort (of unsorted.bin)  |  $ time ./spcmp sort acme_corp.unsorted.bin  |  rc 0  real 0.895s  2026-12-02T20:24:44Z
[SORT] Completed: file created: acme_corp.unsorted.sorted.pcmp
```

```
[Phase 2] sha256sum sorted.pcmp and unsorted.sorted.pcmp  |  $ time sha256sum acme_corp.sorted.pcmp acme_corp.unsorted.sorted.pcmp  |  rc 0  real 0.049s  2026-12-02T20:24:44Z
0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f  acme_corp.sorted.pcmp
0e20c28325bcb147b17a585a88f485f8e2f940012acbf1e59803cddf72fd133f  acme_corp.unsorted.sorted.pcmp
```

```
[Phase 2] Regenerate original via dataset_gen.py  |  $ time /usr/bin/python3 dataset_gen.py --name acme_corp --seed 20260602 --size-mb 128.0 --out acme_corp.regen.bin  |  rc 0  real 15.263s  2026-12-02T20:24:59Z
```

```
[Phase 2] sha256sum regenerated  |  $ time sha256sum acme_corp.regen.bin  |  rc 0  real 0.100s  2026-12-02T20:24:59Z
22a0174ac1c6db628d48063301e2412cf46cad80d97ddda595e0ee440f1f5b44  acme_corp.regen.bin
```
