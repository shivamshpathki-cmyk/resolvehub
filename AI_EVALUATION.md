# Assistant evaluation

The public demo uses deterministic rules, version 1. Its fixed fixture contains 12 fictional labeled inputs with expected category, priority and article ID or abstention. In this run the category matched 10/12, priority matched 12/12, and the expected article or abstention matched 10/12. See docs/evaluation.json for each input, expectation, prediction and per-class precision, recall and F1. Run evaluate() in backend/domain.mjs to reproduce the output.

Two misses expose vocabulary gaps: “Laptop screen flickers” and “Orders time out” lack the keywords required by the hardware and application rules. A workflow may accept a recommendation while classification is wrong. Live review counts use the most recent decision on each ticket. They measure reviewer behavior in a fictional workspace.

For a class, precision = true positives / predicted positives, recall = true positives / labeled positives, and F1 = 2 × true positives / (predicted positives + labeled positives). The implementation uses zero for empty denominators. Article match counts correct abstentions. It is an exact-match metric, not precision at k. These examples are hand-authored and overlap with the vocabulary used to define the rules. They do not estimate operational accuracy. No LLM benchmark, token-cost reduction or confidence calibration was measured.

To extend the evaluation, freeze independently written labels before looking at model outputs. Add paraphrases, irrelevant incidents and multi-symptom reports. Report confusion counts and per-class sample size. For retrieval, ask independent reviewers which passages actually support each answer, and compare the local-model path against the same frozen baseline.
