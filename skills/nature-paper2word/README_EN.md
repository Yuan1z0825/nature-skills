# `nature-paper2word` Skill

[中文说明](README.md)

Compile an academic manuscript or research report from Markdown into journal- or school-compliant Word (`.docx`): declared typography, native editable equations, three-line tables, equation numbering and cross-references, CSL-JSON and common citation styles — with a check before export and a reconciliation pass after it.

## What To Use It For

- Turning a Markdown draft written with `nature-writing` and its siblings into a submission-ready Word file.
- Typesetting to a school or journal specification: fonts, sizes, line spacing, margins, heading levels, three-line tables, page numbers, headers, table of contents.
- Exporting one manuscript in several layouts (thesis version, journal version).
- Papers whose equations must stay editable and numbered, rather than images or plain text.
- Simplified-Chinese author-date bibliographies sorted by pinyin, with a built-in *Sociological Studies* (`shxyj`) style.

## Typical Requests

- "Export this manuscript as the Word file our graduate school requires."
- "Typeset it to this journal template, number equations per chapter, GB/T 7714 references."
- "Give me a general version first, then the school version of the same paper."
- "Equations and tables must stay editable in Word, not images."
- "Use our school's own `.docx` template and keep its cover and declarations."
- "Format this manuscript using the journal's PDF, screenshots or pasted instructions."

## What You Need To Provide

- **The manuscript**: a Markdown file. If it is plain text, a PDF or an old `.docx`, this skill normalizes it to Markdown first and leaves the original untouched.
- **Format requirements** (optional): written journal or school rules, or a `.docx` template. A template works when its formatting is defined in styles; hand-applied direct formatting is not extracted as a style. If only a reference paper's appearance is available, supply written requirements or have the host read them and prepare `format.txt`.
- **References** (optional): `.bib` or CSL-JSON (recommended). Without them no bibliography is generated; citations can be inserted with a reference manager after export.
- **Context**: Chinese or English, thesis or journal submission, the target journal or school.

## Outputs

- One `.docx`: equations as native Word objects; three-line tables, captions, page numbers, headers, table of contents and the bibliography produced from the requirements file.
- A pre-export check that reports contract violations by line number with the fix, plus numeric-integrity and style reconciliation results after export.
- Several layouts on request, all from the same manuscript.
- A clear list of written requirements the engine could not apply, and pages that still need visual inspection in Word.

## Boundaries

- Custom covers are not generated, and merged cells, multi-column text and text-wrapped figures are not supported; complete those in Word after export. Existing covers and declarations can be kept with `--base-template`.
- Only equation cross-references are supported; figure and table numbers are typed into the caption.
- TOC page numbers and chapter headers are Word fields; Word asks once whether to update them.
- No PDF, HTML or LaTeX output; no slide decks or grant application forms.
- Existing DOCX files are normalized to Markdown and exported again; compare content and objects before and after conversion. Native-object preservation is not guaranteed.
- A reference `.docx` is a template only when its formatting lives in styles. Hand-applied direct formatting is not extracted and should not be treated as a stable style.

## Runtime and Dependencies

The export engine is the PyPI package `md-to-word-docx`; this skill is documentation only and carries no local script. Confirm the command is available before use:

```bash
md-to-word --version
```

If nothing is printed, run `pip install md-to-word-docx` and check again. The full vocabulary, contract details and limits are in the manual shipped inside the package; `md-to-word --contract` prints its absolute path.

## Related Skills

- `nature-writing`: drafting the manuscript and its section-level argument (input to this one)
- `nature-polishing`: language polishing and academic phrasing (input to this one)
- `nature-citation`: searching for and exporting reference entries (RIS / ENW / Zotero RDF)
- `nature-ref-verifier`: cross-checking reference metadata
- `nature-paper2ppt`: turning the same paper into a presentation deck

## Upstream and Licence

The engine and this documentation come from the open-source project [md-to-word](https://github.com/ls-open/md-to-word) (MIT). Bundled CSL styles come from [Citation Style Language](https://github.com/citation-style-language/styles), under CC BY-SA 3.0.
