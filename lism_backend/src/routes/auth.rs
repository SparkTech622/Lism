use axum::{extract::State, http::StatusCode, routing::post, Json, Router};
use bcrypt::{hash, verify, DEFAULT_COST};
use chrono::Utc;
use jsonwebtoken::{encode, EncodingKey, Header};
use sqlx::PgPool;

use crate::models::{
    user::{AuthResponse, Claims, User, UserPublic},
    LoginRequest, RegisterRequest,
};

pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/api/auth/register", post(register))
        .route("/api/auth/login",    post(login))
        .with_state(pool)
}

async fn register(
    State(pool): State<PgPool>,
    Json(body): Json<RegisterRequest>,
) -> Result<(StatusCode, Json<AuthResponse>), (StatusCode, Json<serde_json::Value>)> {
    if body.name.trim().is_empty() || body.email.trim().is_empty() || body.password.len() < 8 {
        return Err(bad("Name, valid email and password (8+ chars) are required"));
    }

    let email_taken = sqlx::query_scalar!(
        "SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)", body.email
    ).fetch_one(&pool).await.map_err(|e| internal(&e.to_string()))?.unwrap_or(false);
    if email_taken { return Err(conflict("Email already registered")); }

    let emp_taken = sqlx::query_scalar!(
        "SELECT EXISTS(SELECT 1 FROM users WHERE employee_id = $1)", body.employee_id
    ).fetch_one(&pool).await.map_err(|e| internal(&e.to_string()))?.unwrap_or(false);
    if emp_taken { return Err(conflict("Employee ID already registered")); }

    let password_hash = hash(&body.password, DEFAULT_COST).map_err(|e| internal(&e.to_string()))?;
    let role = body.role.unwrap_or_else(|| "lab_technician".into());

    let user = sqlx::query_as!(User,
        "INSERT INTO users (name, email, employee_id, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, employee_id, password_hash, role, is_active, created_at",
        body.name, body.email, body.employee_id, password_hash, role
    ).fetch_one(&pool).await.map_err(|e| internal(&e.to_string()))?;

    let token = make_token(&user).map_err(|e| internal(&e))?;
    Ok((StatusCode::CREATED, Json(AuthResponse { token, user: UserPublic::from(user) })))
}

async fn login(
    State(pool): State<PgPool>,
    Json(body): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, (StatusCode, Json<serde_json::Value>)> {
    let user = sqlx::query_as!(User,
        "SELECT id, name, email, employee_id, password_hash, role, is_active, created_at
         FROM users WHERE email = $1 AND is_active = TRUE",
        body.email
    ).fetch_optional(&pool).await.map_err(|e| internal(&e.to_string()))?;

    let user = user.ok_or_else(|| unauthorized("Invalid email or password"))?;

    let valid = verify(&body.password, &user.password_hash).map_err(|e| internal(&e.to_string()))?;
    if !valid { return Err(unauthorized("Invalid email or password")); }

    let token = make_token(&user).map_err(|e| internal(&e))?;
    Ok(Json(AuthResponse { token, user: UserPublic::from(user) }))
}

fn make_token(user: &User) -> Result<String, String> {
    let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "change_me_in_production".into());
    let hours: i64 = std::env::var("JWT_EXPIRY_HOURS").ok().and_then(|v| v.parse().ok()).unwrap_or(24);
    let claims = Claims { sub: user.id.to_string(), email: user.email.clone(), role: user.role.clone(), exp: (Utc::now().timestamp() + hours * 3600) as usize };
    encode(&Header::default(), &claims, &EncodingKey::from_secret(secret.as_bytes())).map_err(|e| e.to_string())
}

fn bad(msg: &str)          -> (StatusCode, Json<serde_json::Value>) { (StatusCode::BAD_REQUEST,           Json(serde_json::json!({"message": msg}))) }
fn conflict(msg: &str)     -> (StatusCode, Json<serde_json::Value>) { (StatusCode::CONFLICT,              Json(serde_json::json!({"message": msg}))) }
fn unauthorized(msg: &str) -> (StatusCode, Json<serde_json::Value>) { (StatusCode::UNAUTHORIZED,          Json(serde_json::json!({"message": msg}))) }
fn internal(msg: &str)     -> (StatusCode, Json<serde_json::Value>) { (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"message": msg}))) }