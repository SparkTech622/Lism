use std::sync::{Arc, Mutex};
use crate::models::{
    company::Company, method::Method, product::Product,
    reagent::Reagent, sample::Sample, user::User,
};

#[derive(Clone)]
pub struct AppState {
    pub samples:  Arc<Mutex<Vec<Sample>>>,
    pub methods:  Arc<Mutex<Vec<Method>>>,
    pub reagents: Arc<Mutex<Vec<Reagent>>>,
    pub products: Arc<Mutex<Vec<Product>>>,
    pub company:  Arc<Mutex<Company>>,
    pub users:    Arc<Mutex<Vec<User>>>,
}