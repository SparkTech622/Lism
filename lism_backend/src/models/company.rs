
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Company {
    pub name:          String,
    pub tagline:       String,
    #[serde(rename = "primaryColor")]
    pub primary_color: String,
    pub logo:          String,
}