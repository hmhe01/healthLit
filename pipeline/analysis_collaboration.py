from __future__ import annotations

"""
Demo analysis: collaboration network based on ETL outputs.

This script loads the normalised institution/author/edge tables produced by the
ETL and runs a few basic network analyses using NetworkX:

- builds a bipartite graph (institutions <-> authors)
- computes degree centrality for both node types
- writes out top authors and institutions by centrality

The goal is to demonstrate a realistic downstream use‑case for the ETL layer:
offline network analysis on the same data that powers the web visualisation.
"""

from pathlib import Path

import networkx as nx
import pandas as pd

from pipeline.config import CONFIG


def load_tables(output_dir: Path) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    inst_path = output_dir / "institutions.parquet"
    auth_path = output_dir / "authors.parquet"
    edges_path = output_dir / "au_af_edges.parquet"

    inst = pd.read_parquet(inst_path)
    auth = pd.read_parquet(auth_path)
    edges = pd.read_parquet(edges_path)
    return inst, auth, edges


def build_bipartite_graph(
    inst: pd.DataFrame, auth: pd.DataFrame, edges: pd.DataFrame
) -> nx.Graph:
    """
    Build a bipartite graph G where:
    - institution nodes: ("af", af_id)
    - author nodes: ("au", au_id)
    - edges weighted by `weight` (co‑authored papers)
    """

    G = nx.Graph()

    # Add institution nodes with attributes.
    for _, row in inst.iterrows():
        G.add_node(
            ("af", int(row["af_id"])),
            bipartite="af",
            name=row["af_name"],
            n_papers=int(row["n_papers"]),
        )

    # Add author nodes with attributes.
    for _, row in auth.iterrows():
        G.add_node(
            ("au", int(row["au_id"])),
            bipartite="au",
            name=row["au_name"],
            n_papers=int(row["n_papers"]),
        )

    # Add edges.
    for _, row in edges.iterrows():
        af_id = int(row["af_id"])
        au_id = int(row["au_id"])
        w = int(row["weight"])
        G.add_edge(("af", af_id), ("au", au_id), weight=w)

    return G


def compute_centrality(G: nx.Graph):
    """
    Compute simple degree centrality for both node types.

    Returns two DataFrames: top authors and top institutions.
    """

    centrality = nx.degree_centrality(G)

    author_rows = []
    inst_rows = []
    for node, cent in centrality.items():
        node_type, node_id = node
        attrs = G.nodes[node]
        if node_type == "au":
            author_rows.append(
                {
                    "au_id": node_id,
                    "au_name": attrs.get("name"),
                    "n_papers": attrs.get("n_papers"),
                    "degree_centrality": cent,
                }
            )
        else:
            inst_rows.append(
                {
                    "af_id": node_id,
                    "af_name": attrs.get("name"),
                    "n_papers": attrs.get("n_papers"),
                    "degree_centrality": cent,
                }
            )

    df_auth = pd.DataFrame(author_rows).sort_values(
        "degree_centrality", ascending=False
    )
    df_inst = pd.DataFrame(inst_rows).sort_values(
        "degree_centrality", ascending=False
    )
    return df_auth, df_inst


def main() -> None:
    output_dir = CONFIG.output_dir
    inst, auth, edges = load_tables(output_dir)
    G = build_bipartite_graph(inst, auth, edges)
    df_auth, df_inst = compute_centrality(G)

    # Show top 10 in console.
    print("Top authors by degree centrality:")
    print(df_auth.head(10))
    print("\nTop institutions by degree centrality:")
    print(df_inst.head(10))

    # Also persist to CSV for downstream inspection or visualisation.
    (output_dir / "analysis").mkdir(parents=True, exist_ok=True)
    df_auth.head(100).to_csv(output_dir / "analysis/top_authors_centrality.csv", index=False)
    df_inst.head(100).to_csv(output_dir / "analysis/top_institutions_centrality.csv", index=False)


if __name__ == "__main__":
    main()

