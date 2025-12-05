from __future__ import annotations

"""
Transformer-based topic mapping and similarity search demo.

This module builds on top of the ETL output `hight_cited_papers.parquet` and
uses a SentenceTransformer (e.g., BioBERT-based) to:

- embed paper titles into a semantic vector space
- cluster embeddings into topics using KMeans
- derive simple topic descriptions from representative titles
- perform nearest-neighbour similarity search for highly cited "seed" papers

The goal is to showcase how the ETL layer can feed an NLP component that
supports evidence mapping and retrieval, in line with the advertised PhD
project's focus on transformer models and data curation.
"""

from pathlib import Path
from typing import List

import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity

from pipeline.config import CONFIG


def load_papers() -> pd.DataFrame:
    """
    Load the normalised high-cited papers table produced by the ETL.
    """

    path = CONFIG.output_dir / "hight_cited_papers.parquet"
    df = pd.read_parquet(path)
    df = df[df["title"].notnull()].reset_index(drop=True)
    return df


def build_text_corpus(df: pd.DataFrame) -> List[str]:
    """
    Construct a simple text field for embedding.

    Uses title as the main signal and optionally appends journal name.
    """

    texts: List[str] = []
    journals = df.get("journal")
    for idx, row in df.iterrows():
        title = str(row["title"])
        journal = ""
        if journals is not None:
            jv = journals.iloc[idx]
            if pd.notna(jv):
                journal = str(jv)
        if journal:
            texts.append(f"{title} [JOURNAL: {journal}]")
        else:
            texts.append(title)
    return texts


def embed_texts(texts: List[str], model_name: str) -> np.ndarray:
    """
    Encode texts into embeddings using a SentenceTransformer model.

    By default this will run on CPU. If you have a CUDA-enabled PyTorch
    installation available, you can pass `device='cuda'` when constructing the
    SentenceTransformer in this function.
    """

    model = SentenceTransformer(model_name)
    embeddings = model.encode(texts, batch_size=16, show_progress_bar=True)
    return np.asarray(embeddings)


def choose_n_clusters(n_samples: int, default: int = 10) -> int:
    """
    Heuristic for selecting a reasonable number of clusters.
    """

    if n_samples <= default:
        return max(2, n_samples // 2)
    return min(default, max(2, n_samples // 50))


def cluster_embeddings(embeddings: np.ndarray, n_clusters: int) -> np.ndarray:
    """
    Cluster embeddings with KMeans and return the cluster labels.
    """

    km = KMeans(n_clusters=n_clusters, random_state=0, n_init="auto")
    labels = km.fit_predict(embeddings)
    return labels


def describe_clusters(df: pd.DataFrame, labels: np.ndarray) -> pd.DataFrame:
    """
    Produce a simple description for each cluster based on representative titles.
    """

    df = df.copy()
    df["topic_cluster_biobert"] = labels
    rows = []
    for cid, group in df.groupby("topic_cluster_biobert"):
        top = group.sort_values("cited_count", ascending=False).head(3)
        rep_titles = " || ".join(top["title"].tolist())
        rows.append(
            {
                "topic_cluster_biobert": int(cid),
                "n_papers": int(len(group)),
                "representative_titles": rep_titles,
            }
        )
    return pd.DataFrame(rows).sort_values("n_papers", ascending=False)


def find_similar_papers(
    df: pd.DataFrame,
    embeddings: np.ndarray,
    top_k_seed: int = 5,
    top_k_sim: int = 20,
) -> pd.DataFrame:
    """
    For a handful of highly cited "seed" papers, find the most similar papers
    based on cosine similarity in the embedding space.
    """

    df = df.copy()
    df = df.reset_index(drop=True)
    seeds = df.sort_values("cited_count", ascending=False).head(top_k_seed)
    results = []
    for _, seed_row in seeds.iterrows():
        idx = int(seed_row.name)
        seed_vec = embeddings[idx : idx + 1]
        sims = cosine_similarity(seed_vec, embeddings).ravel()
        df["similarity_to_seed"] = sims
        similar = (
            df[df.index != idx]
            .sort_values("similarity_to_seed", ascending=False)
            .head(top_k_sim)
        )
        for _, row in similar.iterrows():
            results.append(
                {
                    "seed_pmid": seed_row.get("pmid"),
                    "seed_title": seed_row["title"],
                    "pmid": row.get("pmid"),
                    "title": row["title"],
                    "similarity": float(row["similarity_to_seed"]),
                }
            )
    return pd.DataFrame(results)


def main() -> None:
    # You can swap this to a domain-specific BioBERT sentence-transformer model
    # such as "pritamdeka/S-BioBert-snli-multinli-stsb" in a GPU-enabled
    # environment.
    model_name = "pritamdeka/S-BioBert-snli-multinli-stsb"

    df = load_papers()
    if df.empty:
        print("No papers found in hight_cited_papers.parquet")
        return

    texts = build_text_corpus(df)
    print(f"Encoding {len(texts)} titles with {model_name} ...")
    embeddings = embed_texts(texts, model_name=model_name)

    n_clusters = choose_n_clusters(len(df), default=10)
    print(f"Clustering into {n_clusters} semantic topics ...")
    labels = cluster_embeddings(embeddings, n_clusters=n_clusters)
    df["topic_cluster_biobert"] = labels

    out_dir = CONFIG.output_dir / "analysis"
    out_dir.mkdir(parents=True, exist_ok=True)

    # Save per-paper topics
    df.to_parquet(out_dir / "paper_topics_biobert.parquet", index=False)

    # Save topic descriptions
    df_clusters = describe_clusters(df, labels)
    df_clusters.to_csv(out_dir / "topic_descriptions_biobert.csv", index=False)

    # Similarity search
    print("Computing nearest neighbours for top cited seed papers ...")
    df_sim = find_similar_papers(df, embeddings, top_k_seed=5, top_k_sim=20)
    df_sim.to_csv(out_dir / "similar_papers_biobert.csv", index=False)

    print("Transformer-based topic mapping and similarity results saved to", out_dir)


if __name__ == "__main__":
    main()

