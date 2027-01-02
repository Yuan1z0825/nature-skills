"""Regression tests for the stand-alone converter scripts (no network access)."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

SCRIPTS = Path(__file__).resolve().parents[2] / "scripts"


def _load(name: str, filename: str):
    if str(SCRIPTS) not in sys.path:
        sys.path.insert(0, str(SCRIPTS))
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / filename)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


converters = _load("nature_search_converters", "converters.py")
format_converter = _load("nature_search_format_converter", "format-converter.py")


def test_format_converter_imports_urlopen_for_real_downloads():
    response = MagicMock()
    response.__enter__.return_value.read.return_value = b"PMID- 1\n"
    with patch.object(format_converter, "urlopen", return_value=response) as opened:
        assert format_converter.efetch_medline("1") == "PMID- 1\n"
    opened.assert_called_once()


def test_ris_escape_keeps_comparison_operators():
    assert converters.ris_escape("Effect at p<0.05 and p>0.01") == "Effect at p<0.05 and p>0.01"


def test_ris_escape_still_strips_markup():
    assert converters.ris_escape("Role of <i>E. coli</i> in <b>disease</b>") == "Role of E. coli in disease"
    assert converters.ris_escape("line<br/>break") == "line break"


def test_medline_bibtex_authors_are_surname_comma_initials():
    fields = {"PMID": ["1"], "AU": ["Smith J", "Doe AB", "Van Der Berg JJ"], "TI": ["T"]}
    bib = converters.medline_to_bib(fields)
    assert "author  = { Smith, J and Doe, AB and Van Der Berg, JJ }" in bib


def test_medline_bibtex_leaves_collective_names_alone():
    bib = converters.medline_to_bib({"PMID": ["1"], "AU": ["World Health Organization"], "TI": ["T"]})
    assert "author  = { World Health Organization }" in bib


@pytest.mark.parametrize(
    ("pg", "start", "end"),
    [
        ("436-44", "436", "444"),
        ("1193-234", "1193", "1234"),
        ("R76-8", "R76", "R78"),
        ("1187-94.e4", "1187", "1194.e4"),
        ("691-694", "691", "694"),
        ("72.e1-72.e4", "72.e1", "72.e4"),
    ],
)
def test_medline_page_ranges_are_written_in_full(pg, start, end):
    nbib = f"PMID- 26017442\nTI  - Deep learning.\nPG  - {pg}\n"

    ris = converters.convert_from_medline(nbib, "ris").splitlines()
    assert f"SP  - {start}" in ris
    assert f"EP  - {end}" in ris
    assert f"  pages   = {{{start}--{end}}}," in converters.convert_from_medline(nbib, "bib").splitlines()
    assert f"%P {start}-{end}" in converters.convert_from_medline(nbib, "enw").splitlines()


@pytest.mark.parametrize("pg", ["e1000097", "031304", "iii-viii", "2016-03-0123", "2017-10"])
def test_medline_pages_that_are_not_shortened_ranges_are_kept(pg):
    enw = converters.convert_from_medline(f"PMID- 1\nPG  - {pg}\n", "enw")
    assert f"%P {pg}" in enw.splitlines()


def test_zero_retries_still_makes_one_attempt(tmp_path):
    import json

    payload = {"message": {"title": ["A Title"], "author": [{"family": "Smith", "given": "J"}], "issued": {"date-parts": [[2020]]}}}
    response = MagicMock()
    response.__enter__.return_value.read.return_value = json.dumps(payload).encode()
    with patch.object(format_converter, "urlopen", return_value=response), patch.object(format_converter, "DELAY", 0):
        ok, name = format_converter.download_crossref("10.1/x", str(tmp_path), "ris", retries=0)
    assert ok, name
    assert (tmp_path / name).exists()


def test_zero_retries_reports_failure_instead_of_crashing(tmp_path):
    with patch.object(format_converter, "urlopen", side_effect=OSError("boom")), patch.object(format_converter, "DELAY", 0):
        ok, message = format_converter.download_crossref("10.1/x", str(tmp_path), "ris", retries=0)
    assert not ok
    assert "boom" in message


@pytest.mark.parametrize(
    ("authors", "ris_names", "bib_names"),
    [
        (
            [{"name": "Example Research Consortium"}],
            ["Example Research Consortium,"],
            "{Example Research Consortium}",
        ),
        (
            [
                {"family": "Smith", "given": "Alice"},
                {"name": "Research Group, East and West"},
                {"family": "Jones", "given": "Bob"},
            ],
            ["Smith, Alice", "Research Group,, East and West,", "Jones, Bob"],
            "Smith, Alice and {Research Group, East and West} and Jones, Bob",
        ),
        (
            [{"family": "Smith", "given": "Alice", "name": "Ignored literal"}],
            ["Smith, Alice"],
            "Smith, Alice",
        ),
        (
            [{"name": r"Research {Group} \ Lab & 100% #1_$^~"}],
            [r"Research {Group} \ Lab & 100% #1_$^~,"],
            (
                r"{Research \textbraceleft{}Group\textbraceright{} \textbackslash{} Lab"
                r" \& 100\% \#1\_\$\textasciicircum{}\textasciitilde{}}"
            ),
        ),
        (
            [{"name": "Example } Lab"}, {"name": ""}, {}],
            ["Example } Lab,"],
            r"{Example \textbraceright{} Lab}",
        ),
    ],
)
@pytest.mark.parametrize("fmt", ["ris", "bib", "enw"])
def test_crossref_download_preserves_corporate_author_names(authors, ris_names, bib_names, fmt):
    import json
    from unittest.mock import mock_open

    payload = {
        "message": {
            "title": ["Synthetic title"],
            "author": authors,
            "issued": {"date-parts": [[2024]]},
            "DOI": "10.0000/synthetic",
        }
    }
    response = MagicMock()
    response.__enter__.return_value.read.return_value = json.dumps(payload).encode()
    writer = mock_open()
    with (
        patch.object(format_converter, "urlopen", return_value=response),
        patch.object(format_converter, "DELAY", 0),
        patch.object(format_converter, "open", writer, create=True),
    ):
        ok, name = format_converter.download_crossref("10.0000/synthetic", ".", fmt)
    assert ok, name
    writer.return_value.write.assert_called_once()
    content = writer.return_value.write.call_args.args[0]
    if fmt == "ris":
        assert [line[6:] for line in content.splitlines() if line.startswith("AU  - ")] == ris_names
    elif fmt == "enw":
        assert [line[3:] for line in content.splitlines() if line.startswith("%A ")] == ris_names
    else:
        assert f"  author  = {{ {bib_names} }}," in content.splitlines()
        # This fix preserves the existing citation-key convention.
        key = authors[0].get("family", "unknown").lower()
        assert content.startswith(f"@article{{{key}2024,\n")
