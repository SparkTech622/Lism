// request body shapes
use serde::Deserialize;
use crate::models::parameter::NewParameter;

#[derive(Debug, Deserialize)]
pub struct CreateSampleRequest {
    pub code:    String,
    pub batch:   String,
    pub product: String,
    pub status:  Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateMethodRequest {
    pub code:     String,
    pub name:     String,
    pub category: String,
    pub params:   Vec<NewParameter>,
}

#[derive(Debug, Deserialize)]
pub struct CreateReagentRequest {
    pub name:        String,
    pub cas:         String,
    pub unit:        String,
    pub current_qty: i32,
    pub max_qty:     i32,
    pub min_qty:     i32,
    pub expiry:      String,   // "YYYY-MM-DD" parsed in handler
    pub location:    String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateCompanyRequest {
    pub name:          Option<String>,
    pub tagline:       Option<String>,
    #[serde(rename = "primaryColor")]
    pub primary_color: Option<String>,
    pub logo:          Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct RegisterRequest {
    pub name:        String,
    pub email:       String,
    pub employee_id: String,
    pub password:    String,
    pub role:        Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    pub email:    String,
    pub password: String,
}