
// Methods are fetched with their parameters in two queries then merged.
use axum::{extract::{Path, State}, http::StatusCode, response::IntoResponse,
           routing::{get, post, delete}, Json, Router};
use sqlx::PgPool;
use uuid::Uuid;
use crate::models::{
    method::{Method, MethodRow},
    parameter::Parameter,
    CreateMethodRequest,
};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/methods",     get(get_methods).post(create_method))
        .route("/api/methods/:id", get(get_method).delete(delete_method))
        .with_state(pool)
}

// Fetch all methods; for each one fetch its parameters
async fn get_methods(State(pool): State<PgPool>) -> impl IntoResponse {
    let rows = match sqlx::query_as!(MethodRow,
        "SELECT id, code, name, category, created_at FROM methods ORDER BY category, name"
    ).fetch_all(&pool).await {
        Ok(r)  => r,
        Err(e) => return (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    };

    let mut methods: Vec<Method> = Vec::with_capacity(rows.len());
    for row in rows {
        let params = sqlx::query_as!(Parameter,
            "SELECT id, method_id, name, unit, min_value, max_value, param_type, sort_order
             FROM method_parameters WHERE method_id = $1 ORDER BY sort_order",
            row.id
        ).fetch_all(&pool).await.unwrap_or_default();

        methods.push(Method { id: row.id, code: row.code, name: row.name, category: row.category, params });
    }

    (StatusCode::OK, Json(methods)).into_response()
}

async fn get_method(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    let row = match sqlx::query_as!(MethodRow,
        "SELECT id, code, name, category, created_at FROM methods WHERE id = $1", id
    ).fetch_optional(&pool).await {
        Ok(Some(r)) => r,
        Ok(None)    => return (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Method not found"}))).into_response(),
        Err(e)      => return (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    };

    let params = sqlx::query_as!(Parameter,
        "SELECT id, method_id, name, unit, min_value, max_value, param_type, sort_order
         FROM method_parameters WHERE method_id = $1 ORDER BY sort_order", id
    ).fetch_all(&pool).await.unwrap_or_default();

    (StatusCode::OK, Json(Method { id: row.id, code: row.code, name: row.name, category: row.category, params })).into_response()
}

async fn create_method(State(pool): State<PgPool>, Json(body): Json<CreateMethodRequest>) -> impl IntoResponse {
    let row = match sqlx::query_as!(MethodRow,
        "INSERT INTO methods (code, name, category) VALUES ($1, $2, $3)
         RETURNING id, code, name, category, created_at",
        body.code, body.name, body.category
    ).fetch_one(&pool).await {
        Ok(r)  => r,
        Err(e) => return (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    };

    let mut params: Vec<Parameter> = vec![];
    for (i, p) in body.params.iter().enumerate() {
        if let Ok(param) = sqlx::query_as!(Parameter,
            "INSERT INTO method_parameters (method_id, name, unit, min_value, max_value, param_type, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, method_id, name, unit, min_value, max_value, param_type, sort_order",
            row.id, p.name, p.unit, p.min_value, p.max_value, p.param_type, i as i32
        ).fetch_one(&pool).await {
            params.push(param);
        }
    }

    (StatusCode::CREATED, Json(Method { id: row.id, code: row.code, name: row.name, category: row.category, params })).into_response()
}

async fn delete_method(State(pool): State<PgPool>, Path(id): Path<Uuid>) -> impl IntoResponse {
    // ON DELETE CASCADE removes parameters automatically
    match sqlx::query!("DELETE FROM methods WHERE id = $1", id).execute(&pool).await {
        Ok(r) if r.rows_affected() > 0 => StatusCode::NO_CONTENT.into_response(),
        Ok(_)  => (StatusCode::NOT_FOUND, Json(serde_json::json!({"message":"Method not found"}))).into_response(),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": e.to_string()}))).into_response(),
    }
}