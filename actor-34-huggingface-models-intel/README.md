# Hugging Face Models & Datasets Intelligence API (MCP)

Extract clean, structured metadata for **Hugging Face Hub models and datasets** — including 30-day downloads, likes, trending scores, pipeline tags, ML libraries (`transformers`, `vllm`, `gguf`, `diffusers`), licenses, gated status, and direct Hub URLs — using the official Hugging Face Hub API with **zero API key required**.

Built for **AI engineers, ML benchmark trackers, VC/market researchers, and autonomous AI agents (MCP-compatible)**.

## Key Features
- **Models & Datasets**: Switch seamlessly between `models` and `datasets` on Hugging Face Hub.
- **Rich Filtering & Sorting**: Filter by keyword `query`, `author` / organization (e.g., `Qwen`, `meta-llama`, `google`), and `pipelineTag` (e.g., `text-generation`, `automatic-speech-recognition`), sorted by `downloads`, `likes`, `trendingScore`, or `lastModified`.
- **Clean Flat JSON Output**: Automatically extracts license identifiers, author names, download/like metrics, and canonical Hub URLs ready for CSV/Excel/JSON export or RAG ingestion.
- **MCP & AI Agent Ready**: Plug directly into Claude Desktop, Cursor, n8n, LangChain, or CrewAI via Apify's Model Context Protocol (MCP) server.

## Example Input
```json
{
  "resourceType": "models",
  "query": "qwen",
  "sort": "downloads",
  "maxResults": 20
}
```

## Example Output
```json
{
  "resourceType": "models",
  "id": "Qwen/Qwen2.5-7B-Instruct",
  "author": "Qwen",
  "downloads": 4125890,
  "likes": 1950,
  "trendingScore": 42,
  "pipelineTag": "text-generation",
  "libraryName": "transformers",
  "license": "apache-2.0",
  "gated": false,
  "private": false,
  "tagsCount": 18,
  "tags": ["transformers", "safetensors", "qwen2", "text-generation", "license:apache-2.0"],
  "lastModified": "2026-11-18T09:12:44.000Z",
  "createdAt": "2024-09-16T11:20:00.000Z",
  "url": "https://huggingface.co/Qwen/Qwen2.5-7B-Instruct",
  "fetchedAt": "2026-12-15T00:00:00.000Z"
}
```

## Pricing (Pay-Per-Event)
- **$0.005** per Actor start
- **$0.005** per model or dataset extracted (**$5.00 per 1,000 records**)
- Platform usage costs are included (you do **not** pay extra compute/proxy fees).

## Use Cases
- **Open-Source AI Market Intelligence**: Track download velocity and adoption of new LLM families (`Qwen`, `Llama`, `DeepSeek`, `Gemma`).
- **License & Compliance Auditing**: Bulk-audit open-weight model licenses (`apache-2.0`, `mit`, gated terms) before enterprise deployment.
- **AI Agent Discovery (MCP)**: Let your coding or research agent query the top Hugging Face models/datasets for a specific ML task on demand.
