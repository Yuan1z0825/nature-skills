# Source routing and operations

## Source routing

See [Source Tiers & Reliability](../../references/source-tiers.md) for source retrieval and fallback routing. Local format conversion from supplied complete records does not require source retrieval, credentials, or network preflight. Retrieve metadata only when the requested verification or missing fields require it; do not invent absent fields.

Quick guide:

| User need | Primary (T1) | Secondary (T2) | Last Resort (T3) |
|-----------|-------------|-----------------|-------------------|
| Medical / clinical | PubMed | Semantic Scholar | Google Scholar |
| Cross-disciplinary | CrossRef | Semantic Scholar | Scopus |
| Preprints / CS / physics | arXiv | bioRxiv / medRxiv | — |
| Exhaustive review | PubMed + CrossRef + arXiv | Semantic Scholar + bioRxiv/medRxiv | WoS / Scopus |
| Citation count sensitive | Semantic Scholar | CrossRef | — |
| Chinese literature | — | — | CNKI / 万方 (manual) |

## Environment setup

### API keys (optional but recommended)

| Service | Env Var | Register At | Free Tier |
|---------|---------|-------------|-----------|
| Semantic Scholar | `SEMANTIC_SCHOLAR_API_KEY` | [api.semanticscholar.org](https://api.semanticscholar.org/) | 100 req/s with key (1/s without) |
| NCBI E-utilities | `NCBI_API_KEY` | [ncbi.nlm.nih.gov/account](https://www.ncbi.nlm.nih.gov/account/) | 10 req/s with key (3/s without) |
| Elsevier / Scopus / ScienceDirect | pybliometrics config | [dev.elsevier.com](https://dev.elsevier.com/) | Depends on API entitlement |
| Firecrawl (publisher pages, PDF text) | `FIRECRAWL_API_KEY` | [firecrawl.dev](https://www.firecrawl.dev/?utm_source=nature-skills&utm_medium=integration) | 1,000 credits/month on the free plan |
| SpecStream Extract (publisher pages, PDF, Word and Excel text) | `SPECSTREAM_API_KEY` | [specstream.ai](https://specstream.ai/extract-api?utm_source=nature-skills&utm_medium=integration) | $10 of credit at sign-up, no card |
| WebRouter (publisher pages, PDF text, web search) | none | [github.com/Nimbleway/webrouter](https://github.com/Nimbleway/webrouter) | No key or account; uses free keyless readers and search |
| SearchApi (Google Scholar results as JSON) | `SEARCHAPI_API_KEY` | [searchapi.io](https://www.searchapi.io/docs/google-scholar) | 100 free requests at sign-up, no card |
| Context.dev (publisher notices) | `CONTEXT_DEV_API_KEY` | [API keys](https://www.context.dev/dashboard/api-keys) | [1,000 credits once for new Free organizations](https://docs.context.dev/account/credits#free-balance-and-refills) |
| TinyFish (publisher pages, PDF text, paper and web search) | `TINYFISH_API_KEY` | [agent.tinyfish.ai/api-keys](https://agent.tinyfish.ai/api-keys) | One key for Fetch and Search |

Set Semantic Scholar / NCBI keys via `export` or `.env` file. Elsevier keys are read from the local pybliometrics config, normally `~/.config/pybliometrics.cfg`; do not copy API keys into this plugin.

### Proxy (if behind firewall)

```bash
export http_proxy=http://127.0.0.1:7890
export https_proxy=http://127.0.0.1:7890
```

### Pre-flight check

```bash
python scripts/preflight.py
```

Run before batch network operations to verify API endpoints are reachable.

### Format converter dependencies

The format converter (`scripts/format-converter.py`) uses Python stdlib only — no extra dependencies. Run `python scripts/format-converter.py --test` to verify the conversion pipeline.

### No-MCP fallback (standalone search)

When the MCP server is not mounted (plain CLI use, skill auto-discovery, CI), the search workflow still runs via two stdlib-only scripts that hit public HTTP APIs directly — the same pattern `nature-citation/scripts/nature_citation.py` uses for CrossRef:

- **Discovery** — `scripts/academic_search.py` queries OpenAlex (basic queries work keyless; a free API key raises the daily budget 10x). OpenAlex indexes CrossRef, PubMed and arXiv-deposited works, so one endpoint covers journals and preprints for keyword/author search, with relevance re-ranking and author disambiguation (`--affiliation` / `--orcid` / `--list-authors`). Returns ranked JSON (title, DOI, authors, year, citations, abstract).
- **Download / convert** — `scripts/format-converter.py` turns the chosen DOIs/PMIDs/arXiv IDs into `.ris`/`.bib`/`.enw`/`.nbib` (CrossRef + PubMed + arXiv, also stdlib-only).

```bash
# discover, then export the picks
python scripts/academic_search.py "graph neural network potentials" --limit 10 --sort cited_by_count
python scripts/format-converter.py --doi 10.1103/physrevlett.120.143001 --format ris
```

OpenAlex meters usage per API key and no longer uses the `mailto` polite pool: create a free key at openalex.org and pass `--api-key` or set `OPENALEX_API_KEY` (sent as a Bearer header). `--mailto` is accepted but ignored. Each script reports per-source failures (HTTP 429, timeout, network) on stderr and exits non-zero, so a caller treats each source independently and continues with another tool. This fallback covers the same T1→T2→T3 sources for *discovery* via OpenAlex; the MCP path remains preferred when available (per-source tool selection, Semantic Scholar / Scopus providers).

### MCP server runtime

Use uv to start the MCP server in an isolated dependency environment:

```bash
uv run --no-project --directory <mcp-server> --with "mcp>=1.0.0,<2.0.0" --with "requests>=2.28.0,<3.0.0" --with "toml>=0.10.2,<2.0.0" --with "lxml>=4.9.0,<6.0.0" --with "pybliometrics>=4.4.1,<5.0.0" python academic_search_server.py
```

`search_papers` defaults to CrossRef, PubMed, and arXiv. Scopus / ScienceDirect are opt-in providers: include `scopus` / `sciencedirect` in `sources`, or call their dedicated tools. These calls use the local pybliometrics config at `~/.config/pybliometrics.cfg` and may consume Elsevier API quota.

### Publisher pages and PDF text (optional)

Use the built-in fetch or browser tools first. If a publisher page returns no article text because it needs JavaScript, or the text is in an open-access PDF, the Firecrawl MCP tool `firecrawl_scrape` or the Firecrawl CLI (`npm install -g firecrawl-cli`, with `FIRECRAWL_API_KEY` set) can read it as Markdown:

```bash
firecrawl scrape https://ieeexplore.ieee.org/document/7780459 --only-main-content -o page.md
```

The page URL is sent to the Firecrawl API, and a PDF costs 1 Firecrawl credit per parsed page (limit it with `--max-pages`). Check that the output holds the abstract or article body; if Firecrawl fails or returns only page chrome, continue with the other tools and report the gap. Read only pages the user can already open.

With `SPECSTREAM_API_KEY` set, SpecStream Extract is another reader for publisher pages, open-access PDFs and supplementary files. One call takes 1 to 20 URLs and returns the main text of each as Markdown, Word and Excel files included:

```bash
curl -s https://api.specstream.ai/v1/extract \
  -H "Authorization: Bearer $SPECSTREAM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.nature.com/articles/s41586-021-03819-2.pdf"]}' \
  | jq -r '.data.results[0].text' > page.md
```

The URLs are sent to the SpecStream API. A page read costs $0.0008 ($0.80 per 1,000), a PDF counts as one page whatever its length, and a page that gives no text is not charged. Each item of `data.results` has a `status`; use the text only when it is `ok`. `read_from` is `live` for the page as it is now, or `archive` when the text comes from SpecStream's stored copy, dated by `captured_at`; report that date with anything taken from it. Run the same check on the output: it must hold the abstract or article body, otherwise continue with the other tools and report the gap.

With no API key at all, WebRouter can read the same pages. `uvx webrouter extract` (needs [uv](https://docs.astral.sh/uv/); `pip install webrouter` also works) sends the URL to a free keyless reader and prints JSON with the page as Markdown:

```bash
uvx webrouter extract https://www.science.org/doi/10.1126/science.abj8754 \
  | jq -r '.documents[0].content' > page.md
```

For an open-access PDF, or when the output lacks the abstract, choose the Jina reader:

```bash
uvx webrouter extract -p jina https://www.nature.com/articles/s41586-021-03819-2.pdf \
  | jq -r '.documents[0].content' > page.md
```

The URL is sent to the reader named by `provider` in the JSON output. A provider key already in the environment, such as `FIRECRAWL_API_KEY`, lets WebRouter use that service too, and a read it serves is billed by that provider. Run the same check on the output: it must hold the abstract or article body, otherwise continue with the other tools and report the gap.

With `TINYFISH_API_KEY` set, TinyFish Fetch is another reader for publisher pages and open-access PDFs. One call takes 1 to 10 URLs, renders pages that need JavaScript, and returns each page's main text as Markdown:

```bash
curl -s --max-time 150 https://api.fetch.tinyfish.ai \
  -H "X-API-Key: $TINYFISH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.nature.com/articles/s41586-021-03819-2"], "format": "markdown"}' \
  | jq -r '.results[0].text' > page.md
```

The URLs are sent to the TinyFish API. A URL that could not be read does not fail the call: it is listed in `errors` with a code such as `bot_blocked`, `login_required`, `timeout` or `page_not_found`, while the other URLs still come back in `results`. Check `errors` first, and do not retry a `login_required` page without access. Run the same check on the output: it must hold the abstract or article body, otherwise continue with the other tools and report the gap.

### Web search for works the indexes miss (optional, T3)

When PubMed, CrossRef, arXiv and Semantic Scholar return nothing for an exact title, or the work is a thesis, report or Chinese-language paper they do not index, WebRouter can stand in for the Google Scholar step without a key, an account or HTML scraping. `uvx webrouter search` sends the query to a free keyless search backend and prints JSON with ranked results (`title`, `url`, `content`):

```bash
uvx webrouter search -n 5 --no-data-apis '"Highly accurate protein structure prediction with AlphaFold"' \
  | jq -r '.results[] | "\(.title)\t\(.url)"'
```

`--include-domain` keeps the results on one site, for example CNKI thesis and journal pages, arXiv, or a WHO report:

```bash
uvx webrouter search -n 5 --no-data-apis --include-domain cnki.net '深度学习 蛋白质结构预测' \
  | jq -r '.results[] | "\(.title)\t\(.url)"'
```

The query is sent to the backend named by `provider` in the JSON output. A provider key already in the environment, such as `TAVILY_API_KEY`, lets WebRouter use that service too, and a search it serves is billed by that provider. These are T3 results: a search hit is a lead, not a record. Warn the user, take the DOI, PMID or arXiv ID from the page and verify it with `scripts/format-converter.py` or CrossRef before citing; read the page itself with `uvx webrouter extract` above. Report CNKI / 万方 hits as found but not verified when no DOI is given.

With `TINYFISH_API_KEY` set, TinyFish Search can run the same lookups. `domain_type=research_paper` searches papers and returns `authors`, `venue`, `year`, `cited_by_count` and, when one exists, `pdf_url` for each result; `pub_year_min` / `pub_year_max` bound the publication year:

```bash
curl -s -G https://api.search.tinyfish.ai \
  -H "X-API-Key: $TINYFISH_API_KEY" \
  --data-urlencode 'query="Highly accurate protein structure prediction with AlphaFold"' \
  -d domain_type=research_paper \
  | jq -r '.results[] | "\(.year)\t\(.venue)\t\(.title)\t\(.url)"'
```

For CNKI and other sites, use an ordinary web search with `include_domains` (comma-separated) and `language`:

```bash
curl -s -G https://api.search.tinyfish.ai \
  -H "X-API-Key: $TINYFISH_API_KEY" \
  --data-urlencode 'query=深度学习 蛋白质结构预测' \
  -d include_domains=cnki.net -d language=zh \
  | jq -r '.results[] | "\(.title)\t\(.url)"'
```

The query is sent to the TinyFish API. The same T3 rules apply: a hit is a lead, not a record. Take the DOI, PMID or arXiv ID from the result or the page and verify it before citing; read the page itself with TinyFish Fetch above.

### Publisher correction notices (optional, T3)

With `CONTEXT_DEV_API_KEY` set and the user's consent, [Context.dev web search](https://docs.context.dev/search/web) can find new correction notices for older papers when updating a review. Restrict results to the journals' sites, a language and an inclusive publication window. Use public terms only. The query and filters go to Context.dev, not to the bibliographic databases. Pricing: 1 credit per 10 web results, +1 with highlights (not requested here).

This example requires direct HTTPS access; skip it if your network requires a proxy. Replace the topic, publisher domains and dates for your review, then run once with Python 3:

```python
import http.client
import json
import os

key = os.environ.get("CONTEXT_DEV_API_KEY", "").strip()
if not key:
    raise SystemExit("Set CONTEXT_DEV_API_KEY first")
if os.getenv("https_proxy") or os.getenv("HTTPS_PROXY"):
    raise SystemExit("This example does not support a proxy")
body = {
    "query": '"author correction" climate change',
    "index": {
        "id": "web",
        "includeDomains": ["nature.com", "link.springer.com"],
        "languages": ["en"],
        "date": {"from": "2025-01-01", "to": "2025-06-30"},
    },
    "limit": 5,
}
conn = http.client.HTTPSConnection("api.context.dev", timeout=20)
try:
    conn.request("POST", "/v1/search", json.dumps(body),
                 {"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    response = conn.getresponse()
    if response.status != 200:
        raise SystemExit(f"Search failed: HTTP {response.status}")
    for hit in json.load(response)["results"]:
        print(json.dumps({k: hit.get(k) for k in ("title", "url", "published_at")}))
except (OSError, http.client.HTTPException, ValueError):
    raise SystemExit("Search failed; check connectivity and the response format") from None
finally:
    conn.close()
```

Treat each hit as a lead. Check the notice on the publisher's site, match it to the original paper, and verify both DOI records in CrossRef before citing. `published_at` describes the indexed page, not necessarily the original paper. The date filter excludes undated pages, so no hits does not rule out a correction.

### Google Scholar as JSON (optional)

Google Scholar has no public API, and scraping it runs into CAPTCHAs (see [Source Tiers](../../references/source-tiers.md)). With `SEARCHAPI_API_KEY` set, [SearchApi](https://www.searchapi.io/docs/google-scholar) returns the same result page as JSON:

```bash
curl -s -G https://www.searchapi.io/api/v1/search \
  -H "Authorization: Bearer $SEARCHAPI_API_KEY" \
  --data-urlencode "engine=google_scholar" \
  --data-urlencode "q=graph neural network potentials" \
  --data-urlencode "as_ylo=2024" \
  | jq '.organic_results[] | {title, link, publication, cited_by: .inline_links.cited_by.total, cites_id: .inline_links.cited_by.cites_id, pdf: .resource.link}'
```

`as_ylo` / `as_yhi` limit the publication years, `num` takes up to 20 results per call and `page` starts at 1. To list the papers that cite a result, send its `cites_id` as `cites=<id>` in place of `q` (adding `q` searches within those citing papers). Each item has `title`, `link`, `publication` (authors, venue, year and host as Scholar prints them), `snippet`, `inline_links.cited_by.total`, and `resource.link` when Scholar shows a PDF or HTML copy. A query with no hits answers HTTP 200 with an `error` field and no `organic_results`; an invalid key answers HTTP 401.

The query is sent to the SearchApi API, and each call is one request on the SearchApi plan. The tier does not change: Google Scholar stays T3, a discovery aid. The `publication` line is often cut short with `…` and carries no DOI, so resolve each pick through CrossRef or PubMed before citing it, and label cited-by counts as Google Scholar's, since they differ from CrossRef and Semantic Scholar counts.

## Error handling

- **MCP tool unavailable**: report specific failure, continue with remaining tools. If the whole MCP server is absent, switch to the No-MCP fallback (`scripts/academic_search.py` + `scripts/format-converter.py`) above.
- **No results**: broaden terms, try alternative sources, suggest user refine query.
- **Script failure (2x)**: fall back to manual generation from MCP-fetched metadata.

## Limitations

- Google Scholar and Semantic Scholar are scraped (not API-backed) — results may vary.
- Chinese literature (CNKI / 万方) not indexed by CrossRef or PubMed.
- Citation counts may be delayed (CrossRef updates monthly).
