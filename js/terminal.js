
window.TRACES = {
  cagm: {
    title: "./cagm",
    lines: [
      [{ t: "$ ./cagm diabetes_cagm_ready.csv --hidden 64 --epochs 100 --batch 64 --lr 0.005", c: "" }],
      [{ t: "License OK -- server check: ", c: "term-dim" }, { t: "PASS", c: "term-pass" }, { t: " | uses remaining: ", c: "term-dim" }, { t: "15", c: "term-ok" }],
      [{ t: "Loaded: ", c: "term-dim" }, { t: "diabetes_cagm_ready.csv", c: "" }, { t: "  rows=768  features=8  classes=2", c: "term-dim" }],
      [{ t: "Early stopping at epoch 29 (best=9, acc=0.8333)", c: "term-dim" }],
      [{ t: "accuracy  ", c: "" }, { t: "0.785156", c: "term-ok" }],
      [{ t: "proof     ", c: "" }, { t: "f8e66dd34cb782bf090211c6c63c0342999fe4f1cf5c8c55b54f532e8071c975", c: "term-warn" }],
      [{ t: "ie_verify ", c: "" }, { t: "PASS", c: "term-pass" }, { t: "  (hash=0x59E4A8B7)", c: "term-dim" }]
    ]
  },
  spcmp: {
    title: "./spcmp",
    lines: [
      [{ t: "$ ./spcmp sort floats_1bil.bin --verbose", c: "" }],
      [{ t: "[SORT] slices=5 total=21.302s out=3496869204 bytes ", c: "term-dim" }, { t: "ratio=0.8742", c: "term-ok" }],
      [{ t: "[SORT] Completed: file created: floats_1bil.sorted.pcmp", c: "term-dim" }],
      [{ t: "real    0m26.597s", c: "term-dim" }],
      [{ t: "$ ./spcmp unsort floats_1bil", c: "" }],
      [{ t: "[UNSORT] Completed: file created: floats_1bil.unsorted.bin", c: "term-dim" }],
      [{ t: "real    0m24.884s", c: "term-dim" }],
      [{ t: "$ cmp floats_1bil.bin floats_1bil.unsorted.bin", c: "" }],
      [{ t: "(no output: byte-identical)", c: "term-ok" }]
    ]
  }
};
