
// This module owns the Postgres connection pool.
// Every route handler receives a clone of the pool via Axum's State extractor.
//
// The pool is created once in main() and shared across all request threads.
// SQLx's PgPool is already Arc-wrapped internally, so cloning it is cheap.

use sqlx::postgres::PgPoolOptions;
use anyhow::Result;

/// Create and return a connection pool.
/// max_connections = 10 is fine for a small lab system.
pub async fn create_pool(database_url: &str) -> Result<sqlx::PgPool> {
    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(database_url)
        .await?;
    Ok(pool)
}