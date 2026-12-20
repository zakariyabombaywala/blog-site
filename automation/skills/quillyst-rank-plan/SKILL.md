---
name: quillyst-rank-plan
description: >-
  Turns a researched Quillyst topic into a page-one ranking plan: proves the
  keyword is winnable for a young site, studies the current Google top 10,
  and produces the rank brief (keyword, outline, snippet target, FAQ,
  internal links, titles) that write-post must follow. Use after research
  and before write-post in every daily publish run.
---

# Quillyst rank plan (page-one strategy)

## Goal

Pick a keyword Quillyst can realistically reach page one for, then plan an article that is
clearly the most useful result on that page. Ranking comes from **relevance + quality +
trust + links**; this skill controls the first three for every article.

## Reality check (read first)

- Quillyst is a **young domain with few backlinks**. It will not beat Wikipedia, Forbes or
  official sites for broad terms like "budget" or "AI tools". It **can** win specific,
  long-tail queries (usually 3–6 words, a clear question or task) where the current results
  are weak, outdated, thin, forum threads or poor intent matches.
- Typical timeline for a new site: long-tail page one in **4–12 weeks** after indexing; harder
  terms take months and backlinks. Plan for many winnable pages, not one big keyword.
- Never use tactics Google penalises: keyword stuffing, doorway pages, copied or spun
  content, fake reviews or experience, link buying or link schemes, hidden text. One
  violation can sink the whole site.

## Ranking parameters we control (priority order)

| #   | Parameter                          | What "page-one ready" means                                                                                                   |
| --- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Search intent match**            | Same type and format as what Google already rewards for the query (guide, list, comparison, how-to, explainer)                |
| 2   | **Topic completeness**             | Covers every subtopic the top 5 cover, plus at least 2 useful things none of them have                                        |
| 3   | **Answer first**                   | The query is answered in the first 2–3 sentences; a 40–60 word direct answer exists for snippet capture                       |
| 4   | **Freshness**                      | Newer, dated facts where the top results are stale (a frequent opening for young sites)                                       |
| 5   | **Trust (E-E-A-T)**                | Primary sources linked, dates given, no unsupported claims, author/byline and site trust pages exist (site handles the pages) |
| 6   | **Keyword placement**              | Primary keyword in metaTitle (near the start), slug, first 100 words and one H2; related phrases used naturally               |
| 7   | **CTR-worthy snippet**             | metaTitle and metaDescription promise a specific benefit and stand out against the top 10 titles                              |
| 8   | **Internal links / topic cluster** | Links to 3–4 related Quillyst posts and the category page; fits a cluster the site is building                                |
| 9   | **Page experience**                | Fast, mobile, stable (the site handles this; do not add heavy embeds)                                                         |
| 10  | **Links from other sites**         | Earned over time via promotion (see `quillyst-rank-refresh`); not part of the daily run                                       |

## Steps

1. **Take the inputs** from `quillyst-pick-topic` and `quillyst-research`: topic, candidate
   primary keyword, related phrases, fact pack.

2. **Study the SERP.** Run WebSearch for the exact candidate keyword (and one close variant).
   For the top 10 results, note:
   - domain type: big brand/official, niche expert site, small blog, forum (Reddit, Quora),
     video, news;
   - format and intent: how-to, list, comparison, definition, news, product page;
   - age: published or updated date if visible;
   - what the top 3 cover (open 2–3 of them with WebFetch and skim their H2s);
   - SERP features: featured snippet (paragraph, list or table), People also ask questions,
     videos, news box.

3. **Score winnability (0–10)**, one point each:
   - [ ] At least 3 of the top 10 are forums, small blogs, thin pages or off-intent results
   - [ ] At least 3 of the top 10 are older than 12 months, or predate the news/change the topic is about
   - [ ] The keyword is specific (3+ words, or a clear question/task)
   - [ ] No more than 4 of the top 10 are huge brands or official sources
   - [ ] The top results miss an angle or question that our fact pack answers
   - [ ] A featured snippet or People also ask box exists (extra ways onto page one)
   - [ ] Intent is informational or comparison (a blog fits; not a store or login page)
   - [ ] Quillyst already has, or is building, related posts in this category (cluster support)
   - [ ] We can be clearly more complete or more current than result #3
   - [ ] Search interest exists (appears in Google autocomplete, People also ask or trends)

   **Decision:** 7–10 go. 5–6: switch to a more specific long-tail variant and re-score once.
   0–4: drop it and return to `quillyst-pick-topic` for the runner-up topic. Never write a
   page you cannot see a path to page one for.

4. **Build the rank brief** (this is what `quillyst-write-post` must follow):
   - **primaryKeyword**: the final keyword, exactly as people search it (lowercase).
   - **Secondary phrases**: 3–6 related terms and People also ask questions, used naturally.
   - **Format**: the format the SERP rewards (match it, then do it better).
   - **Outline**: H2s covering every subtopic of the top 5, plus at least 2 gap sections;
     one H2 contains the primary keyword or its close variant.
   - **Snippet target**: a question-style H2 followed immediately by a 40–60 word direct answer
     paragraph, or a numbered list / table if the current snippet is a list / table.
   - **FAQ**: 2–4 People also ask questions answered in 2–4 sentences each (`## FAQ`).
   - **Freshness hooks**: which facts must carry "as of <Month YYYY>".
   - **Internal links**: the cluster's pillar (from `automation/clusters.md`) with a descriptive
     anchor, 2–3 related cluster posts, and the category page `/<category>`. A pillar links to
     its strongest cluster posts instead.
   - **Titles**: 2 `metaTitle` options (30–49 chars, since the site appends " · Quillyst" and the full title must stay under 60; keyword first, specific benefit,
     year or number only when true and useful) and 1 `metaDescription` (about 150–155 chars,
     answers "why this result"). Pick the one that stands out most against the top 10 titles.
   - **Slug**: short, contains the primary keyword's main words, no stop-word padding.

5. **Record the keyword in frontmatter** of the draft that write-post creates:
   `primaryKeyword: '<keyword>'`. The checker uses it to verify placement.

## Output

Hand off to `quillyst-write-post`:
`{ primaryKeyword, secondary[], format, outline[], snippetTarget, faq[], freshness[], internalLinks[], metaTitle, metaDescription, slug, winnabilityScore, serpNotes }`

`quillyst-seo-check` later confirms the draft actually delivers this brief.

## Do not

- Chase a keyword because it is popular if the score is below 5
- Copy the structure or wording of a competitor; cover the same ground in our own words and go further
- Add the keyword more often than reads naturally (aim for roughly 0.5–1.5% of words; the checker flags stuffing)
- Promise rankings in titles or text, or invent statistics to look more complete
