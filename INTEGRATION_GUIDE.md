# Frontend ↔ Axum Backend Integration

## ✅ What Was Done

### Backend (Rust/Axum)
- **Complete REST API** with CRUD operations for all entities
- **Models**: Sample, Method, Reagent, Product, Company
- **In-memory state management** with Arc<Mutex<>> for thread safety
- **CORS enabled** for frontend cross-origin requests
- **Error handling** with proper HTTP status codes
- **Data initialization** with sample data on startup

### Frontend (React)
- **Fetch helpers** in `src/api/api.js` for all API operations
- **AppContext integration** with async data loading
- **Automatic data sync** - components will fetch from backend instead of hardcoded data
- **Loading state** available for UX during data fetch

---

## 🚀 Running the System

### 1. Start Backend
```bash
cd lism_backend
cargo run
# Server runs on http://127.0.0.1:3000
```

### 2. Start Frontend
```bash
cd lism_frontend
npm run dev
# Update vite.config.js if needed to proxy API calls
```

---

## 📡 API Endpoints

### Samples
- `GET /api/samples` - Get all samples
- `GET /api/samples/:id` - Get specific sample
- `POST /api/samples` - Create sample
- `PUT /api/samples/:id` - Update sample
- `DELETE /api/samples/:id` - Delete sample

### Methods
- `GET /api/methods` - Get all methods
- `GET /api/methods/:id` - Get specific method
- `POST /api/methods` - Create method
- `PUT /api/methods/:id` - Update method
- `DELETE /api/methods/:id` - Delete method

### Reagents
- `GET /api/reagents` - Get all reagents
- `GET /api/reagents/:id` - Get specific reagent
- `POST /api/reagents` - Create reagent
- `PUT /api/reagents/:id` - Update reagent
- `DELETE /api/reagents/:id` - Delete reagent

### Products
- `GET /api/products` - Get all products

### Company
- `GET /api/company` - Get company info
- `PUT /api/company` - Update company info

---

## 🔧 Using the Context

Components can now use the API automatically:

```jsx
import { useApp } from './store/AppContext'

export default function MyComponent() {
  const { samples, methods, addSample, loading } = useApp()
  
  if (loading) return <div>Loading...</div>
  
  const handleAddSample = async () => {
    await addSample({
      code: 'QA-2025-006',
      batch: 'B-1046',
      product: 'Test',
      status: 'pending'
    })
  }
  
  return (
    <div>
      {samples.map(s => <div key={s.id}>{s.code}</div>)}
      <button onClick={handleAddSample}>Add Sample</button>
    </div>
  )
}
```

---

## 📝 Fetch Helpers (api.js)

Each entity has a consistent API:

```javascript
// Examples
await samplesAPI.getAll()
await samplesAPI.getById('s1')
await samplesAPI.create({ code: '...', batch: '...', ... })
await samplesAPI.update('s1', { ...updated })
await samplesAPI.delete('s1')

// Same pattern for methodsAPI, reagentsAPI, companyAPI
```

---

## 🔄 Data Flow

```
Frontend Component
       ↓
    useApp() hook
       ↓
  AppContext (with API calls)
       ↓
   api.js (fetch helpers)
       ↓
Backend API (http://localhost:3000/api/*)
       ↓
  In-memory state (Arc<Mutex<>>)
```

---

## ⚙️ Next Steps (Optional)

### Add Database
Replace in-memory state with PostgreSQL via SQLx:
```toml
sqlx = { version = "0.7", features = ["runtime-tokio", "postgres"] }
```

### Add Authentication
- JWT tokens in headers
- User sessions
- Role-based access control

### Add Error Handling
- Custom error types
- Detailed error responses
- Validation middleware

### Add Logging
- Request/response logging
- Error tracking
- Performance metrics

---

## ✨ Notes

- Backend uses **Tokio** for async runtime
- All data is **in-memory** (resets on server restart)
- CORS is **permissive** (change for production)
- No database (add PostgreSQL for persistence)
- Frontend components are **fully reactive** with real API data
