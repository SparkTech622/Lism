
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct User {
    pub id:            Uuid,
    pub name:          String,
    pub email:         String,
    pub employee_id:   String,
    #[serde(skip_serializing)]
    pub password_hash: String,
    pub role:          String,
    pub is_active:     bool,
    pub created_at:    DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserPublic {
    pub id:          Uuid,
    pub name:        String,
    pub email:       String,
    pub employee_id: String,
    pub role:        String,
    pub is_active:   bool,
}

impl From<User> for UserPublic {
    fn from(u: User) -> Self {
        Self { id: u.id, name: u.name, email: u.email,
               employee_id: u.employee_id, role: u.role, is_active: u.is_active }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub:   String,
    pub email: String,
    pub role:  String,
    pub exp:   usize,
}

#[derive(Debug, Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user:  UserPublic,
}