# LISM Frontend - Developer Guide

## Quick Start

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm build
```

## Adding a New Feature

### 1. Create a New Component

```jsx
// src/components/NewFeature.jsx
import { useApp } from '../store/AppContext'
import { Card, Btn, Badge } from './ui'

export default function NewFeature() {
  const { /* required state */ } = useApp()
  
  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-[#e8edf5]">Feature Title</h1>
      {/* Your content */}
    </div>
  )
}
```

### 2. Add Route in App.jsx

```jsx
<Route path="/new-feature" element={<NewFeature />} />
```

### 3. Add Navigation Item in Layout.jsx

```jsx
const navItems = [
  // ... existing items
  { to: '/new-feature', icon: IconComponent, label: 'New Feature', section: 'main' },
]
```

## Global State Management

### Accessing State

```jsx
const { samples, methods, reagents, products, company } = useApp()
```

### Adding Data

```jsx
const { addSample, addMethod, addReagent } = useApp()

addSample({
  code: 'QA-2025-006',
  batch: 'B-1050',
  product: 'Beverages',
  status: 'pending',
  tests: 0,
  passed: 0,
  received: new Date().toISOString().split('T')[0]
})
```

### Updating Company Info

```jsx
const { setCompany } = useApp()

setCompany({
  name: 'New Lab Name',
  tagline: 'Quality Division',
  primaryColor: '#00e5c3',
  logo: 'NL'
})
```

## UI Component Examples

### Button

```jsx
<Btn variant="primary" onClick={() => {}}>Save</Btn>
<Btn variant="ghost">Cancel</Btn>
<Btn variant="danger">Delete</Btn>
```

### Modal

```jsx
<Modal title="Add Item" onClose={() => {}} wide={false}>
  <FormGroup label="Name">
    <Input value={name} onChange={(e) => setName(e.target.value)} />
  </FormGroup>
  <ModalActions>
    <Btn onClick={() => {}}>Cancel</Btn>
    <Btn variant="primary" onClick={() => {}}>Save</Btn>
  </ModalActions>
</Modal>
```

### Card

```jsx
<Card className="p-5">
  <p className="text-sm font-semibold">Title</p>
  <p className="text-xs text-[#8892a4]">Content</p>
</Card>
```

### StatCard

```jsx
<StatCard
  label="Total Items"
  value={42}
  delta="+5 today"
  accent="green"
  onClick={() => {}}
/>
```

### Badge

```jsx
<Badge status="completed" label="Completed" />
<Badge status="inprogress" />
<Badge status="rejected" noDot />
```

## Styling Guide

### Colors (CSS Variables)

```css
--color-lims-bg: #090c12;          /* Main background */
--color-lims-surface: #131720;     /* Card background */
--color-lims-accent: #00e5c3;      /* Primary accent */
--color-lims-red: #ff3d5a;         /* Alert/Error */
--color-lims-amber: #f5a623;       /* Warning */
--color-lims-blue: #4d9fff;        /* Info */
--color-lims-text: #e8edf5;        /* Main text */
--color-lims-text2: #8892a4;       /* Secondary text */
--color-lims-text3: #4a5568;       /* Tertiary text */
--color-lims-border: #1e2535;      /* Border color */
```

### Common Classes

```jsx
// Text sizes
<p className="text-xs">Extra small</p>
<p className="text-sm">Small</p>
<p className="text-base">Base</p>
<p className="text-2xl">Large</p>

// Colors
<p className="text-[#00e5c3]">Accent color</p>
<p className="text-[#8892a4]">Secondary color</p>
<p className="text-[#4a5568]">Tertiary color</p>

// Font weights
<p className="font-mono">Monospace (DM Mono)</p>
<p style={{ fontFamily: 'Syne, sans-serif' }}>Display font</p>
<p className="font-bold">Bold</p>
<p className="font-medium">Medium</p>

// Spacing
<div className="mb-6">Margin bottom</div>
<div className="p-5">Padding</div>
<div className="gap-3">Gap between items</div>

// Borders
<div className="border border-[#1e2535]">Bordered</div>
<div className="border-b border-[#1e2535]">Border bottom</div>
<div className="rounded-lg">Rounded corners</div>

// Background
<div className="bg-[#131720]">Surface background</div>
<div className="bg-[#0e1118]">Secondary background</div>
```

## Form Pattern

```jsx
const [form, setForm] = useState({
  name: '',
  category: 'default',
  description: ''
})

const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

return (
  <div className="grid grid-cols-2 gap-3">
    <FormGroup label="Name">
      <Input value={form.name} onChange={set('name')} />
    </FormGroup>
    <FormGroup label="Category">
      <Select value={form.category} onChange={set('category')}>
        <option>Option 1</option>
        <option>Option 2</option>
      </Select>
    </FormGroup>
    <FormGroup label="Description" className="col-span-2">
      <Textarea value={form.description} onChange={set('description')} />
    </FormGroup>
  </div>
)
```

## Data Structures

### Sample

```javascript
{
  id: 's1',
  code: 'QA-2025-001',
  batch: 'B-1042',
  product: 'Detergents',
  status: 'completed', // 'completed', 'inprogress', 'pending', 'rejected'
  tests: 3,
  passed: 3,
  received: '2025-04-20'
}
```

### Method

```javascript
{
  id: 'm1',
  code: 'ISO-4316',
  name: 'pH Determination',
  category: 'Physical', // Physical, Chemical, Microbiological, Nutritional, Sensory
  params: [
    {
      name: 'pH',
      unit: 'pH',
      min: 6.5,
      max: 7.5,
      type: 'numeric' // 'numeric', 'pass_fail', 'text'
    }
  ]
}
```

### Reagent

```javascript
{
  id: 'r1',
  name: 'Hydrochloric Acid (HCl)',
  cas: '7647-01-0',
  unit: 'mL',
  current: 320,
  max: 500,
  min: 100,
  expiry: '2025-12-15',
  location: 'Cabinet A-2'
}
```

### Company

```javascript
{
  name: 'Qualab Technologies',
  tagline: 'Quality Analytics Division',
  primaryColor: '#00e5c3',
  logo: 'QL'
}
```

## Animations

Available animations in index.css:

```css
/* Fade up on page entry */
.page-enter { animation: fadeUp 0.2s ease both; }

/* Pulsing dot (status indicator) */
.pulse-dot { animation: pulse-dot 2s infinite; }

/* Slide animations */
@keyframes slideInLeft { /* Used for menu items */ }
@keyframes slideInRight { /* Used for content */ }

/* Glow effect */
@keyframes glow { /* Subtle attention-drawing */ }
```

## Best Practices

1. **Always use `useApp()`** for global state instead of prop drilling
2. **Keep components focused** - One responsibility per component
3. **Use the UI library** - Don't create custom versions of Button, Card, etc.
4. **Follow the naming** - Use status values consistently (completed, inprogress, pending, rejected, etc.)
5. **Responsive design** - Use grid and flex utilities from Tailwind
6. **Accessible** - Keep semantic HTML, use proper labels
7. **Dark mode first** - All colors are optimized for dark theme

## Troubleshooting

### Routes not working?
- Check AppProvider wraps everything in App.jsx
- Verify BrowserRouter is imported
- Check route paths match NavLink `to` props

### State not updating?
- Use the hooks returned by useApp()
- Don't try to mutate state directly
- Use setState functions provided

### Styling issues?
- Check Tailwind classes are spelled correctly
- Use custom colors in square brackets: `text-[#00e5c3]`
- Verify font family is set correctly
- Check z-index if elements overlap

### Component not showing?
- Verify it's exported as `default export`
- Check the route is added in App.jsx
- Look for console errors
- Ensure AppProvider context is available

## Resources

- [React Documentation](https://react.dev)
- [React Router Documentation](https://reactrouter.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)

---

**Happy coding!** 🚀
