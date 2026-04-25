
// Matches columns in method_parameters table.
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Parameter {
    pub id:         Uuid,
    pub method_id:  Uuid,
    pub name:       String,
    pub unit:       String,
    pub min_value:  Option<f64>,
    pub max_value:  Option<f64>,
    pub param_type: String,
    pub sort_order: i32,
}

// Used when creating a new method — no id/method_id yet
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewParameter {
    pub name:       String,
    pub unit:       String,
    pub min_value:  Option<f64>,
    pub max_value:  Option<f64>,
    pub param_type: String,
}