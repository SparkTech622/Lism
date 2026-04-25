
// Method row from DB. Parameters are fetched separately and attached.
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};
use crate::models::parameter::Parameter;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct MethodRow {
    pub id:         Uuid,
    pub code:       String,
    pub name:       String,
    pub category:   String,
    pub created_at: DateTime<Utc>,
}

// What the frontend receives — method + its parameters
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Method {
    pub id:       Uuid,
    pub code:     String,
    pub name:     String,
    pub category: String,
    pub params:   Vec<Parameter>,
}