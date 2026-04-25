use axum::{extract::State, http::StatusCode, response::IntoResponse, routing::get, Json, Router};
use sqlx::PgPool;
use crate::models::product::{Product, ProductRow};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/products", get(get_products))
        .with_state(pool)
}

async fn get_products(State(pool): State<PgPool>) -> impl IntoResponse {
    match sqlx::query_as!(ProductRow,
        "SELECT id, name, icon, color, count, methods_list, description FROM products ORDER BY name"
    ).fetch_all(&pool).await {
        Ok(rows) => {
            let products: Vec<Product> = rows.into_iter().map(Product::from).collect();
            (StatusCode::OK, Json(products)).into_response()
        }
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}