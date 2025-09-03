import express from 'express'
await db.read()
if (!db.data) {
db.data = {
menu: [
{ id: 1, name: 'Veg Fried Rice', price: 80, stock: 20, category: 'Main' },
{ id: 2, name: 'Chicken Biryani', price: 120, stock: 15, category: 'Main' },
{ id: 3, name: 'Sandwich', price: 50, stock: 30, category: 'Snack' },
{ id: 4, name: 'Cutlet', price: 40, stock: 25, category: 'Snack' },
{ id: 5, name: 'Cold Coffee', price: 35, stock: 40, category: 'Drink' }
],
orders: [],
nextOrderId: 1
}
await db.write()
}


const app = express()
app.use(cors())
app.use(express.json())


// List menu
app.get('/api/menu', async (req, res) => {
await db.read()
res.json(db.data.menu)
})


// List orders
app.get('/api/orders', async (req, res) => {
await db.read()
res.json(db.data.orders)
})


// Place order
app.post('/api/order', async (req, res) => {
const { items, customer } = req.body
if (!items || !Array.isArray(items) || items.length === 0) {
return res.status(400).json({ error: 'No items in order' })
}


await db.read()
// Simple stock check and update
const menu = db.data.menu
for (const it of items) {
const m = menu.find(x => x.id === it.id)
if (!m) return res.status(400).json({ error: `Menu item ${it.id} not found` })
if (m.stock < it.qty) return res.status(400).json({ error: `${m.name} out of stock` })
}


// Deduct stock
for (const it of items) {
const m = menu.find(x => x.id === it.id)
m.stock -= it.qty
}


const order = {
id: db.data.nextOrderId++,
items,
customer: customer || {},
status: 'placed',
createdAt: new Date().toISOString()
}


db.data.orders.push(order)
await db.write()


res.json({ success: true, order })
})


const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`))
