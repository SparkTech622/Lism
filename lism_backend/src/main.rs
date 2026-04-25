// src/main.rs
mod db;
mod models;
mod routes;

use axum::{routing::get, Router};
use tower_http::cors::CorsLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("RUST_LOG").unwrap_or_else(|_| "info".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let database_url = std::env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set in .env or environment");

    tracing::info!("Connecting to database...");
    let pool = db::create_pool(&database_url)
        .await
        .expect("Failed to connect to Postgres. Is it running?");
    tracing::info!("Database connected");

    tracing::info!("Running migrations...");
    sqlx::migrate!("./migrations")
        .run(&pool)
        .await
        .expect("Migration failed");
    tracing::info!("Migrations applied");

    let app = Router::new()
        .route("/api/health", get(health))
        .merge(routes::auth::router(pool.clone()))
        .merge(routes::sample::router(pool.clone()))
        .merge(routes::method::router(pool.clone()))
        .merge(routes::reagent::router(pool.clone()))
        .merge(routes::product::router(pool.clone()))
        .merge(routes::company::router(pool.clone()))
        .layer(CorsLayer::permissive());

    let addr = "0.0.0.0:8080";
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    tracing::info!("LIMS backend ready at http://{}", addr);
    axum::serve(listener, app).await.unwrap();
}

async fn health() -> axum::Json<serde_json::Value> {
    axum::Json(serde_json::json!({ "status": "ok", "service": "lims-backend" }))
}