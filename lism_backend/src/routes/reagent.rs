use axum::{extract::{Path, State}, http::StatusCode, response::IntoResponse,
           routing::{get, post, put, delete}, Json, Router};
use sqlx::PgPool;
use uuid::Uuid;
use chrono::NaiveDate;
use crate::models::{reagent::Reagent, CreateReagentRequest};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/reagents",     get(get_reagents).post(create_reagent))
        .route("/api/reagents/:id", get(get_reagent).put(update_reagent).delete(delete_reagent))
        .with_state(pool)
}

async fn get_reagents(State(pool): State<PgPool>) -> impl IntoResponse {
    match sqlx::query_as!(Reagent,
        "SELECT id, name, cas, unit, current_qty, max_qty, min_qty, expiry, location FROM reagents ORDER BY name"
    ).fetch_all(&pool).await {
        Ok(r)  => (StatusCode::OK, Json(r)).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn get_reagent(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    match sqlx::query_as!(Reagent,
        "SELECT id, name, cas, unit, current_qty, max_qty, min_qty, expiry, location FROM reagents WHERE id = $1", id
    ).fetch_optional(&pool).await {
        Ok(Some(r)) => (StatusCode::OK, Json(r)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Reagent not found"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn create_reagent(State(pool): State<PgPool>, Json(body): Json<CreateReagentRequest>) -> impl IntoResponse {
    // Parse "YYYY-MM-DD" string to NaiveDate
    let expiry = match NaiveDate::parse_from_str(&body.expiry, "%Y-%m-%d") {
        Ok(d)  => d,
        Err(_) => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({"message":"expiry must be YYYY-MM-DD"}))).into_response(),
    };
    match sqlx::query_as!(Reagent,
        "INSERT INTO reagents (name, cas, unit, current_qty, max_qty, min_qty, expiry, location)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, name, cas, unit, current_qty, max_qty, min_qty, expiry, location",
        body.name, body.cas, body.unit, body.current_qty, body.max_qty, body.min_qty, expiry, body.location
    ).fetch_one(&pool).await {
        Ok(r)  => (StatusCode::CREATED, Json(r)).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn update_reagent(State(pool): State<PgPool>, Path(id): Path<Uuid>, Json(body): Json<serde_json::Value>) -> impl IntoResponse {
    let qty = body["current_qty"].as_i64().unwrap_or(0) as i32;
    match sqlx::query_as!(Reagent,
        "UPDATE reagents SET current_qty = $1 WHERE id = $2
         RETURNING id, name, cas, unit, current_qty, max_qty, min_qty, expiry, location",
        qty, id
    ).fetch_optional(&pool).await {
        Ok(Some(r)) => (StatusCode::OK, Json(r)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Reagent not found"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn delete_reagent(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    match sqlx::query!("DELETE FROM reagents WHERE id = $1", id).execute(&pool).await {
        Ok(r) if r.rows_affected() > 0 => StatusCode::NO_CONTENT.into_response(),
        Ok(_)  => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Reagent not found"}))).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}