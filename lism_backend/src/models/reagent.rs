
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::NaiveDate;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Reagent {
    pub id:          Uuid,
    pub name:        String,
    pub cas:         String,
    pub unit:        String,
    pub current_qty: i32,
    pub max_qty:     i32,
    pub min_qty:     i32,
    pub expiry:      NaiveDate,
    pub location:    String,
}