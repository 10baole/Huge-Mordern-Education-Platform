import os
import numpy as np
import pandas as pd
from typing import List, Optional
from sentence_transformers import SentenceTransformer

# --- NEW: Import FastAPI and Pydantic ---
from fastapi import FastAPI
from pydantic import BaseModel

# --- All your friend's functions (NO CHANGES) ---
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
    texts = (df["title"].astype(str) + " . " +
             df["description"].astype(str)).tolist()
    return texts


def compute_and_cache_embeddings(model_name: str, texts: List[str], cache_path: str):
    print("Tải model và tính embedding")
    model = SentenceTransformer(model_name)
    embs = model.encode(texts, convert_to_numpy=True, show_progress_bar=True)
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
                print(
                    "Số lượng embedding khác với số dòng CSV -> sẽ tính lại và ghi đè cache.")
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

# --- (interactive_loop and main functions are NO LONGER NEEDED) ---

# ===================================================================
# --- NEW: API Code Starts Here ---
# ===================================================================


# This dictionary will hold our loaded model and data
# so we don't reload it on every request
context = {}

app = FastAPI()

# --- NEW: Define API request/response models (like DTOs) ---


class RecommendRequest(BaseModel):
    query: str
    history_course_ids: Optional[List[int]] = []  # For personalization


class CourseResult(BaseModel):
    id: int
    title: str
    category: str
    level: str
    score: float
    description: Optional[str] = None


class RecommendResponse(BaseModel):
    results: List[CourseResult]

# --- NEW: Load model on startup ---


@app.on_event("startup")
def load_model_data():
    """This function runs ONCE when the server starts."""
    print("Startup: Loading model and data...")
    course_file = "courses_sample.csv"

    df = load_csv(course_file)
    texts = get_texts_for_embedding(df)

    # IMPORTANT: We use the cache here, we don't delete it like in main()
    embs, model = load_embeddings_or_compute(texts, CACHE_EMB_FILE)

    id_to_idx = {int(r["id"]): i for i, r in df.iterrows()}

    # Store in the global 'context' dict for our endpoint to use
    context["df"] = df
    context["embs"] = embs
    context["model"] = model
    context["id_to_idx"] = id_to_idx
    print("Startup: Model and data loaded successfully.")

# --- NEW: Create the API endpoint ---


@app.post("/recommend", response_model=RecommendResponse)
async def post_recommend(request: RecommendRequest):
    """
    This is the main API endpoint. It replaces the 'interactive_loop'.
    """
    # Get the loaded data
    df = context["df"]
    embs = context["embs"]
    model = context["model"]
    id_to_idx = context["id_to_idx"]

    # 1. Embed the user's query
    query_vec = embed_query(model, request.query)

    # 2. Get history vectors (if any)
    history_vecs = np.empty((0, embs.shape[1]), dtype=embs.dtype)
    valid_history_ids = [
        cid for cid in request.history_course_ids if cid in id_to_idx]

    if valid_history_ids:
        history_vecs = np.vstack([embs[id_to_idx[cid]]
                                 for cid in valid_history_ids])

    # 3. Combine with history for personalization
    final_vec = combine_with_history(query_vec, history_vecs, alpha=0.7)

    # 4. Search
    top_idx, top_scores = search_top_k(embs, final_vec, top_k=5)

    # 5. Format the results
    results = []
    for i, score in zip(top_idx, top_scores):
        row = df.iloc[i]
        results.append(CourseResult(
            id=int(row['id']),
            title=row['title'],
            category=row['category'],
            level=row['level'],
            score=float(score),
            description=row['description']
        ))

    return RecommendResponse(results=results)


@app.get("/")
def root():
    return {"message": "Course Recommendation API is running"}
