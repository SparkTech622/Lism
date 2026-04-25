use axum::{extract::State, http::StatusCode, response::IntoResponse, routing::{get, put}, Json, Router};
use sqlx::PgPool;
use crate::models::{company::Company, UpdateCompanyRequest};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/company", get(get_company).put(update_company))
        .with_state(pool)
}

async fn get_company(State(pool): State<PgPool>) -> impl IntoResponse {
    match sqlx::query_as!(Company,
        "SELECT name, tagline, primary_color, logo FROM company WHERE id = 1"
    ).fetch_optional(&pool).await {
        Ok(Some(c)) => (StatusCode::OK, Json(c)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Company not configured"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}

async fn update_company(State(pool): State<PgPool>, Json(body): Json<UpdateCompanyRequest>) -> impl IntoResponse {
    // COALESCE: keep existing value if the field is not provided in the request
    match sqlx::query_as!(Company,
        r#"UPDATE company
           SET name          = COALESCE($1, name),
               tagline       = COALESCE($2, tagline),
               primary_color = COALESCE($3, primary_color),
               logo          = COALESCE($4, logo)
           WHERE id = 1
           RETURNING name, tagline, primary_color, logo"#,
        body.name, body.tagline, body.primary_color, body.logo
    ).fetch_optional(&pool).await {
        Ok(Some(c)) => (StatusCode::OK, Json(c)).into_response(),
        Ok(None)    => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Company row not found"}))).into_response(),
        Err(e)      => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}