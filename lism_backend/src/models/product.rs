
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct ProductRow {
    pub id:           Uuid,
    pub name:         String,
    pub icon:         String,
    pub color:        String,
    pub count:        i32,
    pub methods_list: Vec<String>,  // TEXT[] in Postgres
    pub description:  String,
}

// Rename methods_list -> methods for frontend compatibility
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Product {
    pub id:          Uuid,
    pub name:        String,
    pub icon:        String,
    pub color:       String,
    pub count:       i32,
    pub methods:     Vec<String>,
    pub description: String,
}

impl From<ProductRow> for Product {
    fn from(r: ProductRow) -> Self {
        Self { id: r.id, name: r.name, icon: r.icon, color: r.color,
               count: r.count, methods: r.methods_list, description: r.description }
    }
}