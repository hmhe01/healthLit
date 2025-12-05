# healthLit

This repository contains a small end‑to‑end prototype for health literature
analytics. It combines:

- a browser‑based visual analytics frontend, and
- a Python ETL + analysis backend,

to provide:

- **Macro‑level views** – country‑level publication distribution and trends
- **Meso‑level views** – institution/author collaboration networks and hub
  detection
- **Micro‑level views** – highly cited papers, citation histories, semantic
  topic clustering and similar‑paper retrieval

## High‑level architecture

Conceptually the system consists of four layers:

1. **Data source** – internal PubMed proxy APIs  
2. **ETL layer**  
   Normalises JSON responses into Parquet tables.
3. **Analysis layer**  
   - collaboration network metrics (NetworkX)  
   - transformer‑based topics and similarity (BioBERT sentence embeddings +
     KMeans + cosine similarity)
4. **Visual layer**  
   Macro/meso/micro dashboards.
