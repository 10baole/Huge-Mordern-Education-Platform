import os
import argparse
import numpy as np
import pandas as pd
import sys
from typing import List, Optional
from sentence_transformers import SentenceTransformer


CACHE_EMB_FILE = "courses_embeddings.npz"


def load_csv(path: str) -> pd.DataFrame:
    if not os.path.exists(path):
        raise FileNotFoundError(f"CSV file not found: {path}")
    
    df = pd.read_csv(path)
    required = {"id", "title", "description", "category", "level", "tags"}
    if not required.issubset(set(df.columns)):
        raise ValueError(f"CSV thiếu cột cần thiết. Cần: {required}")

    df["id"] = df["id"].astype(int)
    df["description"] = df["description"].fillna("")
    return df


def get_texts_for_embedding(df: pd.DataFrame) -> List[str]:
    texts = (df["title"].astype(str) + " . " + df["description"].astype(str)).tolist()
    return texts


def compute_and_cache_embeddings(model_name: str, texts: List[str], cache_path: str):
    print("Tải model và tính embedding")
    model = SentenceTransformer(model_name)
    embs  = model.encode(texts, convert_to_numpy=True, show_progress_bar=True)

    norms = np.linalg.norm(embs, axis=1, keepdims=True)
    norms[norms == 0] = 1e-9

    embs = embs / norms
    np.savez_compressed(cache_path, embeddings=embs)

    print(f"Embedding đã được lưu vào {cache_path}")
    return embs, model


def load_embeddings_or_compute(texts: List[str], cache_path: str):
    model_name = "AITeamVN/Vietnamese_Embedding"
    if os.path.exists(cache_path):
        try:
            arr = np.load(cache_path)
            embs = arr["embeddings"]
            if embs.shape[0] != len(texts):
                print("Số lượng embedding khác với số dòng CSV -> sẽ tính lại và ghi đè cache.")
                return compute_and_cache_embeddings(model_name, texts, cache_path)
            print(f"Tải embedding từ cache: {cache_path}")

            model = SentenceTransformer(model_name)
            return embs, model
        
        except Exception as e:
            print("Không thể load cache, sẽ tính lại. Lỗi:", e)
            return compute_and_cache_embeddings(model_name, texts, cache_path)
    else:
        return compute_and_cache_embeddings(model_name, texts, cache_path)


def embed_query(model: SentenceTransformer, q: str) -> np.ndarray:
    v = model.encode([q], convert_to_numpy=True)
    v = v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9)
    return v[0]


def combine_with_history(query_vec: np.ndarray, history_vecs: np.ndarray, alpha: float = 0.7) -> np.ndarray:
    if history_vecs.size == 0:
        return query_vec
    
    user_vec = np.mean(history_vecs, axis=0, keepdims=False)
    user_vec = user_vec / (np.linalg.norm(user_vec) + 1e-9)

    final = alpha * query_vec + (1.0 - alpha) * user_vec
    final = final / (np.linalg.norm(final) + 1e-9)
    return final


def search_top_k(embs: np.ndarray, query_vec: np.ndarray, top_k: int = 5):
    scores = embs.dot(query_vec) 
    top_idx = np.argsort(-scores)[:top_k]
    return top_idx, scores[top_idx]


def interactive_loop(df: pd.DataFrame, embs: np.ndarray, model: SentenceTransformer, topk: int, allow_history: bool):
    id_to_idx = {int(r["id"]): i for i, r in df.iterrows()}
    print("\n=== Semantic Search Interactive ===")
    print("Nhập truy vấn tiếng Việt, ví dụ: 'cách giải nhanh bài toán đạo hàm'")
    print("Nhập ':quit' để thoát. Nhập ':history 1,2,3' để set user history (course ids).")
    history_ids: List[int] = []
    history_vecs = np.empty((0, embs.shape[1]), dtype=embs.dtype)

    while True:
        q = input("\nQuery > ").strip()
        if q == "":
            continue
        if q.lower() == ":quit":
            print("Thoát.")
            break
        if q.startswith(":history"):
            try:
                parts = q.split(None, 1)
                if len(parts) == 1 or not parts[1].strip():
                    history_ids = []
                    history_vecs = np.empty((0, embs.shape[1]), dtype=embs.dtype)
                    print("Đã xóa lịch sử.")
                    continue
                ids = [int(x.strip()) for x in parts[1].split(",") if x.strip()]
                unknown = [cid for cid in ids if cid not in id_to_idx]
                if unknown:
                    print("Các course id không có trong dataset:", unknown)
                    continue
                history_ids = ids
                history_vecs = np.vstack([embs[id_to_idx[cid]] for cid in history_ids])
                print("Đặt lịch sử user thành:", history_ids)
                continue
            except Exception as e:
                print("Lỗi khi parse history:", e)
                continue

        # process query
        query_vec = embed_query(model, q)
        if allow_history and history_vecs.size > 0:
            final_vec = combine_with_history(query_vec, history_vecs, alpha=0.7)
        else:
            final_vec = query_vec

        top_idx, top_scores = search_top_k(embs, final_vec, top_k=topk)
        print(f"\nTop {topk} kết quả:")
        for rank, (i, score) in enumerate(zip(top_idx, top_scores), start=1):
            row = df.iloc[i]
            print(f"{rank:02d}. [id={int(row['id'])}] {row['title']}  (category: {row['category']}, level: {row['level']})  score={float(score):.4f}")
            # optionally show short description
            desc = (row['description'] or "")
            if desc:
                print(f"    -> {desc[:220]}{'...' if len(desc) > 220 else ''}")


def main():
    course_file = "courses_sample.csv"
    df = load_csv(course_file)
    texts = get_texts_for_embedding(df)

    cache_path = CACHE_EMB_FILE
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
            print("Đã xoá cache embeddings - rebuild mới.")
        except Exception:
            pass

    embs, model = load_embeddings_or_compute(texts, cache_path)

    print(f"Loaded {embs.shape[0]} embeddings with dim={embs.shape[1]}")
    interactive_loop(df, embs, model, topk=5, allow_history=True)


if __name__ == "__main__":
    main()