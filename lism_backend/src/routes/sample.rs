use axum::{extract::{Path, State}, http::StatusCode, response::IntoResponse, routing::{get, post, put, delete}, Json, Router};
use sqlx::PgPool;
use uuid::Uuid;
use chrono::NaiveDate;
use crate::models::{sample::Sample, CreateSampleRequest};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/samples",     get(get_samples).post(create_sample))
        .route("/api/samples/:id", get(get_sample).put(update_sample).delete(delete_sample))
        .with_state(pool)
}

async fn get_samples(State(pool): State<PgPool>) -> impl IntoResponse {
    match sqlx::query_as!(Sample,
        "SELECT id, code, batch, product, status, tests, passed, received FROM samples ORDER BY created_at DESC"
    ).fetch_all(&pool).await {
        Ok(rows) => (StatusCode::OK, Json(rows)).into_response(),
        Err(e)   => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn get_sample(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    match sqlx::query_as!(Sample,
        "SELECT id, code, batch, product, status, tests, passed, received FROM samples WHERE id = $1", id
    ).fetch_optional(&pool).await {
        Ok(Some(s)) => (StatusCode::OK, Json(s)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Sample not found"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn create_sample(State(pool): State<PgPool>, Json(body): Json<CreateSampleRequest>) -> impl IntoResponse {
    let status   = body.status.unwrap_or_else(|| "pending".into());
    let received = chrono::Local::now().date_naive();
    match sqlx::query_as!(Sample,
        "INSERT INTO samples (code, batch, product, status, received)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, code, batch, product, status, tests, passed, received",
        body.code, body.batch, body.product, status, received
    ).fetch_one(&pool).await {
        Ok(s) => (StatusCode::CREATED, Json(s)).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn update_sample(State(pool): State<PgPool>, Path(id): Path<Uuid>, Json(body): Json<serde_json::Value>) -> impl IntoResponse {
    let status = body["status"].as_str().unwrap_or("pending");
    match sqlx::query_as!(Sample,
        "UPDATE samples SET status = $1 WHERE id = $2
         RETURNING id, code, batch, product, status, tests, passed, received",
        status, id
    ).fetch_optional(&pool).await {
        Ok(Some(s)) => (StatusCode::OK, Json(s)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Sample not found"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn delete_sample(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    match sqlx::query!("DELETE FROM samples WHERE id = $1", id).execute(&pool).await {
        Ok(r) if r.rows_affected() > 0 => StatusCode::NO_CONTENT.into_response(),
        Ok(_)  => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Sample not found"}))).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}