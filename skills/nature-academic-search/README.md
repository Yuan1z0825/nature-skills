# `nature-academic-search` 技能

[English](README_EN.md)

`nature-academic-search` 用于多源学术检索、文献元数据核查、引用格式生成、严格他引审计和高影响力引用者分析。

## 适合用它做什么

- 在 CrossRef、PubMed、arXiv、Scopus、ScienceDirect 等来源中检索论文。
- 根据 DOI、PMID 或 arXiv ID 获取结构化文献信息。
- 生成 Nature、APA、IEEE、Vancouver 等引用格式。
- 构建 MeSH 检索式，辅助医学和生命科学主题检索。
- 审计目标论文的严格他引，排除自引、团队引和明显合作网络引用。
- 识别院士、Fellow、高被引学者、院校领导或领域专家如何引用目标论文。

## 典型请求

- “帮我查这篇论文的严格他引，并列出高影响力引用者。”
- “按这个主题找 20 篇近五年的 Nature/Science/Cell 相关论文。”
- “把这些 DOI 转成 Nature 格式引用，并导出 RIS。”
- “为 PubMed 检索式补 MeSH 词和同义词。”

## 你需要提供

- 检索主题、关键词、时间范围、期刊范围或目标文献 DOI。
- 是否允许使用 Scopus / ScienceDirect 等需要本机配置的来源。
- 严格他引的排除口径，例如是否排除同机构、共同作者或课题组网络。

## 产出

- 去重后的文献表，包含标题、作者、年份、期刊、DOI 和来源。
- 引用格式文本或 `.ris`、`.bib`、`.nbib`、`.enw` 等文献管理文件。
- 严格他引统计表和引用上下文摘要。
- 查询策略、数据源说明和无法验证的条目列表。

## 运行和依赖

- PubMed 检索需要配置 `PUBMED_EMAIL` 或 `mcp-server/config.toml`。
- Scopus / ScienceDirect 依赖本机 `pybliometrics` 配置，默认读取 `~/.config/pybliometrics.cfg`。
- 不要把 Elsevier API key 写入仓库文件；只在本机安全配置中保存。
- 可选：设置 `FIRECRAWL_API_KEY` 后，当内置抓取工具拿不到正文时，可用 [Firecrawl](https://www.firecrawl.dev/?utm_source=nature-skills&utm_medium=integration) 把需要 JavaScript 渲染的出版社页面和开放获取 PDF 读成 Markdown。
- 可选：设置 `SPECSTREAM_API_KEY` 后，也可用 [SpecStream Extract](https://specstream.ai/extract-api?utm_source=nature-skills&utm_medium=integration) 读取出版社页面、开放获取 PDF 以及补充材料中的 Word 和 Excel 文件，每 1,000 页 0.80 美元，未读到正文的页面不计费。
- 可选：不需要 API key 或账号，也可用 [WebRouter](https://github.com/Nimbleway/webrouter) 通过 `uvx webrouter extract` 把出版社页面读成 Markdown；开放获取 PDF 加 `-p jina`。适合没有设置 Firecrawl 或 SpecStream key 的情况。
- 可选：PubMed、CrossRef、arXiv 都检索不到的题名、学位论文、报告或中文文献，可用 `uvx webrouter search` 做不需要 key 的网页检索，`--include-domain cnki.net` 可限定到知网页面；结果只作为线索，引用前回到 DOI 或 PMID 核实。
- 可选：设置 `SEARCHAPI_API_KEY` 后，可用 [SearchApi](https://www.searchapi.io/docs/google-scholar) 以 JSON 获取 Google Scholar 检索结果（标题、链接、出处、被引次数、PDF 链接）以及某篇文献的施引文献列表；这些结果仍只作发现线索，需回到 DOI 记录或 PubMed 核实。
- 可选：设置 `CONTEXT_DEV_API_KEY` 后，可用 [Context.dev](https://docs.context.dev/search/web) 按日期范围[检索出版社的更正通知](static/core/routing-and-ops.md#publisher-correction-notices-optional-t3)。引用前需核实通知和原论文。
- 可选：设置 `TINYFISH_API_KEY` 后，[TinyFish](https://www.tinyfish.ai/) 一个 key 同时提供两项：TinyFish Fetch 一次读取最多 10 个出版社页面或开放获取 PDF 并返回 Markdown，读不到的 URL 在 `errors` 中单独给出原因；TinyFish Search 用 `domain_type=research_paper` 检索论文，返回作者、期刊、年份、被引次数和 PDF 链接。

## 边界

- 二级学术索引只能作为发现线索，关键字段应回到 DOI、PubMed、出版社页面或数据库记录核实。
- 严格他引判断需要明确排除规则；没有作者/机构信息时会标注不确定。
- 无权限数据库不会被绕过，只会报告缺失来源或需要用户登录。

## 相关技能

- `nature-citation`：为手稿 claim 匹配 Nature/CNS/Cell 支撑文献。
- `nature-literature-pipeline`：把一次性检索升级为持续文献监测。
- `nature-ref-verifier`：逐条核查参考文献字段。
