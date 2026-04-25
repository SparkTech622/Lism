
// Matches columns: id, code, batch, product, status, tests, passed, received
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::NaiveDate;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Sample {
    pub id:       Uuid,
    pub code:     String,
    pub batch:    String,
    pub product:  String,
    pub status:   String,
    pub tests:    i32,
    pub passed:   i32,
    pub received: NaiveDate,
}