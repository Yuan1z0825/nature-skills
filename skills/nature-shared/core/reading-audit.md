# Paper reading and evidence checks

Use the calling skill's language, labels and output format. Put coverage in the existing
source or limitations field, or in the delivery message when the artifact has a fixed
schema. Keep operational notes out of translations and manuscript prose.

## Match the scope to the question

- For screening, label each candidate by available evidence (metadata, abstract, excerpt,
  verified sections). Use abstracts to prioritize follow-up. Do not dismiss an idea or
  assert novelty from snippets, prior notes or abstract-only matches.
- For an excerpt or narrow question, check the relevant passage and associated exhibits.
  State what you checked. Skip logging for simple lookups and citation conversion.
- For close reading, track each version, appendix and supplement separately. With partial
  access, say what was unavailable and limit the claim to the material checked.

## Check the paper before comparing ideas

1. Independently extract the actual problem, assumptions, mechanism, metrics and blind
   spots, sample sizes, baselines, controlled variables, failures and limitations. Check
   whether the body narrows the abstract's claims. Record this before comparing with
   the user's hypothesis.
2. Check key equations against the original numbering, symbols, dimensions or units,
   indices, constraints and derivation assumptions. Try a small example or limiting
   case when useful. Label your own derivations. Inspect the original page for OCR errors.
3. Open the actual figures and tables supporting the claims. Record page and exhibit,
   axes or headers, units, legend, uncertainty and relevant values or diagram connections.
   Label estimates. Distinguish caption claims from visual observations. Rendering alone
   cannot establish that an image was inspected.
4. Distinguish author statements, data-supported findings, inference and unresolved claims.
   Anchor pivotal judgments to a version and page or section with a short supporting
   phrase, table cell, plot location or equation number. Surface contradictions. Say
   "not found in the checked material" when coverage is partial.
5. For novelty checks, actively seek counterexamples using synonyms and equivalent
   mechanisms under different names. Compare tasks, splits, metric direction and budgets
   before ranking results. Report search scope, strongest prior overlap, remaining
   differences and open questions. A failed search cannot establish priority.

## Record and audit coverage

For deep reads, use the local helper in `../scripts/reading_coverage.py` relative to
this file when available (Python 3.9+, optional PyMuPDF for PDFs). Use one fresh log
per source in a private task directory. Never commit logs or put source text in notes.
Run from the shared skill directory, replacing sample paths and evidence.

```sh
python scripts/reading_coverage.py paper.jsonl read paper.pdf 1-4
python scripts/reading_coverage.py paper.jsonl confirm 1-2 --note "Methods and sample sizes, sec. 2"
python scripts/reading_coverage.py paper.jsonl rendered 3-4
python scripts/reading_coverage.py paper.jsonl viewed 3 --note "Fig. 2, peak near 3 s"
python scripts/reading_coverage.py paper.jsonl report
```

- Ranges start at 1 and accept lists such as 1-3,5. PDF indices count from the first
  physical page. UTF-8 text uses lines or form-feed-delimited pages. Keep line and page
  references separate. Record image pages only in page logs.
- The helper logs nonempty text emitted by read. Confirm only after inspecting the full
  unit. Omit truncated output and keyword hits. For other readers use a separate log,
  e.g. `python scripts/reading_coverage.py other.jsonl init 20 --unit page --note "DOI, v2"`,
  then `python scripts/reading_coverage.py other.jsonl external 1-2 --note "viewer result 7, methods"`.
  Use external for fully inspected scans too. Seeing one figure does not cover a page.
- The percentage counts distinct confirmed and externally reviewed units. It measures
  recorded attestations and cannot prove comprehension. Report the denominator, ranges,
  gaps, exhibits actually viewed, rendered-only pages and missing sections. Check all
  key exhibits and supplied supplements before claiming a complete read.
- If the helper is unavailable, deduplicate observed ranges manually. Mark unknown
  coverage when evidence or totals are missing. For an audit of past activity, inspect
  only existing logs and tool results. Never backfill or reread to inflate past coverage.
