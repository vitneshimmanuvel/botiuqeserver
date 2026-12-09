// Aurelle shared API — links the boutique website and the billing software.
// Zero dependencies. Run locally: node server.js (port 4000). On Vercel: api/index.js
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { seed } from './seed.js'

const DIR = path.dirname(fileURLToPath(import.meta.url))
const FILE = process.env.VERCEL ? '/tmp/aurelle-db.json' : path.join(DIR, 'db.json')
const PORT = process.env.PORT || 4000

let db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : seed()
const save = () => { try { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)) } catch (e) { console.error('save failed', e.message) } }
save()

// Signed tokens (no server memory needed, so they survive serverless restarts)
const SECRET = process.env.SECRET || 'aurelle-local-secret'
const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url')
const makeToken = () => { const p = Buffer.from(JSON.stringify({ u: db.settings.adminUser, exp: Date.now() + 7 * 864e5 })).toString('base64url'); return p + '.' + sign(p) }
const checkToken = (t) => {
  const [p, s] = (t || '').split('.')
  if (!p || !s || sign(p) !== s) return false
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now() } catch { return false }
}
const uid = (p) => p + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase()

function upsertCustomer(c, total, date) {
  if (!c?.phone && !c?.name) return
  let cu = db.customers.find((x) => (c.phone && x.phone === c.phone) || (!c.phone && x.name === c.name))
  if (!cu) {
    cu = { id: uid('C'), name: c.name || 'Walk-in', phone: c.phone || '', email: c.email || '', city: c.city || '', since: date, orders: 0, spent: 0, last: date }
    db.customers.push(cu)
  }
  Object.assign(cu, { name: c.name || cu.name, email: c.email || cu.email, city: c.city || cu.city })
  cu.orders += 1
  cu.spent += total
  cu.last = date
}

function createOrder(body) {
  const items = (body.items || []).filter((i) => i.qty > 0)
  if (!items.length) throw new Error('Cart is empty')
  for (const it of items) {
    const p = db.products.find((x) => x.id === it.pid)
    if (!p) throw new Error('Product not found')
    if (p.stock < it.qty) throw new Error(`Only ${p.stock} left of ${p.name}`)
  }
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const discount = Math.min(Number(body.discount) || 0, subtotal)
  const gst = Math.round(((subtotal - discount) * db.settings.gst) / 100)
  const shipping = body.channel === 'online' && subtotal - discount < db.settings.freeShipAbove ? db.settings.shipping : 0
  const total = subtotal - discount + gst + shipping
  for (const it of items) db.products.find((x) => x.id === it.pid).stock -= it.qty
  const date = new Date().toISOString()
  const order = {
    id: 'AU' + (db.seq.order++),
    billNo: 'INV-' + (db.seq.bill++),
    date,
    channel: body.channel === 'store' ? 'store' : 'online',
    status: body.channel === 'store' ? 'Delivered' : 'Placed',
    history: [{ status: body.channel === 'store' ? 'Delivered' : 'Placed', at: date }],
    customer: body.customer || {},
    items, subtotal, discount, gst, shipping, total,
    payment: body.payment || 'UPI',
    staff: body.staff || '',
  }
  db.orders.unshift(order)
  upsertCustomer(order.customer, total, date)
  save()
  return order
}

const money = (n) => '₹' + Number(n).toLocaleString('en-IN')
function invoiceHtml(o) {
  const s = db.settings
  const rows = o.items.map((i, k) => `<tr><td>${k + 1}</td><td>${i.name}${i.size ? ` <small>(${i.size})</small>` : ''}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.price * i.qty)}</td></tr>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${o.billNo} · ${s.storeName}</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{margin:0;background:#f3eee7;font-family:Jost,sans-serif;color:#1d1a17;padding:24px}
.inv{max-width:760px;margin:auto;background:#fff;padding:40px;border-radius:14px;box-shadow:0 10px 40px #0001}
h1{font-family:'Cormorant Garamond',serif;font-size:38px;margin:0;letter-spacing:2px}.top{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;border-bottom:1px solid #eee;padding-bottom:20px}
.muted{color:#8a8178;font-size:13px;line-height:1.6}.tag{display:inline-block;padding:4px 10px;border-radius:20px;background:#f3eee7;font-size:12px;text-transform:uppercase;letter-spacing:1px}
table{width:100%;border-collapse:collapse;margin:24px 0;font-size:14px}th{text-align:left;color:#8a8178;font-weight:500;border-bottom:1px solid #eee;padding:10px 6px}td{padding:12px 6px;border-bottom:1px solid #f4f1ec}
.tot{margin-left:auto;width:280px;font-size:14px}.tot div{display:flex;justify-content:space-between;padding:6px 0}.tot .g{font-size:20px;font-weight:500;border-top:1px solid #1d1a17;margin-top:6px;padding-top:12px}
.btn{background:#1d1a17;color:#fff;border:0;padding:12px 22px;border-radius:30px;font:inherit;cursor:pointer;margin-top:24px}
@media print{body{background:#fff;padding:0}.inv{box-shadow:none}.btn{display:none}}@media(max-width:560px){.inv{padding:22px}.tot{width:100%}}</style></head>
<body><div class="inv"><div class="top"><div><h1>${s.storeName.toUpperCase()}</h1><div class="muted">${s.address}<br>${s.phone} · GSTIN ${s.gstin}</div></div>
<div style="text-align:right"><div class="tag">${o.channel === 'store' ? 'In-store' : 'Online'} · ${o.status}</div><div class="muted" style="margin-top:10px"><b>${o.billNo}</b><br>Order ${o.id}<br>${new Date(o.date).toLocaleString('en-IN')}</div></div></div>
<div class="muted" style="margin-top:20px"><b style="color:#1d1a17">Billed to</b><br>${o.customer.name || 'Walk-in customer'}<br>${o.customer.phone || ''} ${o.customer.email ? '· ' + o.customer.email : ''}<br>${o.customer.address || ''} ${o.customer.city || ''}</div>
<table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="tot"><div><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount ? `<div><span>Discount</span><span>− ${money(o.discount)}</span></div>` : ''}
<div><span>GST (${s.gst}%)</span><span>${money(o.gst)}</span></div>${o.shipping ? `<div><span>Shipping</span><span>${money(o.shipping)}</span></div>` : ''}
<div class="g"><span>Total</span><span>${money(o.total)}</span></div><div class="muted"><span>Paid via</span><span>${o.payment}</span></div></div>
<p class="muted" style="text-align:center;margin-top:30px">Thank you for shopping with ${s.storeName}.</p>
<div style="text-align:center"><button class="btn" onclick="print()">Print / Save PDF</button></div></div></body></html>`
}

function send(res, code, data, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' })
  res.end(type === 'application/json' ? JSON.stringify(data) : data)
}

const COLS = ['products', 'employees', 'customers']
const publicDb = () => ({ products: db.products, settings: { storeName: db.settings.storeName, gst: db.settings.gst, shipping: db.settings.shipping, freeShipAbove: db.settings.freeShipAbove, phone: db.settings.phone, address: db.settings.address, hero: db.settings.hero, banner: db.settings.banner } })

function readBody(req) {
  // Vercel pre-parses the body; plain Node gives us a stream
  if (process.env.VERCEL && req.body !== undefined) return Promise.resolve(typeof req.body === 'string' ? req.body : req.body ? JSON.stringify(req.body) : '')
  return new Promise((ok) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => ok(b)) })
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, '')
  const body = await readBody(req)
  {
    try {
      const url = new URL(req.url, 'http://x')
      // On Vercel every path is rewritten to /api/index?__path=<original path>
      const realPath = url.searchParams.get('__path') ?? url.pathname
      const parts = realPath.split('/').filter(Boolean)
      if (parts.length === 0) return send(res, 200, { ok: true, name: 'Aurelle API' })
      const data = body ? JSON.parse(body) : {}
      const authed = checkToken((req.headers.authorization || '').replace('Bearer ', ''))
      const M = req.method

      if (parts[0] === 'invoice' && parts[1]) {
        const o = db.orders.find((x) => x.id === parts[1] || x.billNo === parts[1])
        return o ? send(res, 200, invoiceHtml(o), 'text/html') : send(res, 404, '<h2 style="font-family:sans-serif">Invoice not found</h2>', 'text/html')
      }
      if (parts[0] !== 'api') return send(res, 404, { error: 'Not found' })
      const [, col, id] = parts

      // Public endpoints (storefront)
      if (col === 'store' && M === 'GET') return send(res, 200, publicDb())
      if (col === 'login' && M === 'POST') {
        if (data.user === db.settings.adminUser && data.pass === db.settings.adminPass) {
          return send(res, 200, { token: makeToken() })
        }
        return send(res, 401, { error: 'Invalid username or password' })
      }
      if (col === 'track' && M === 'GET') {
        const q = (id || '').toUpperCase()
        const phone = url.searchParams.get('phone')
        const o = db.orders.find((x) => x.id === q || x.billNo === q)
        if (!o || (phone && o.customer.phone !== phone)) return send(res, 404, { error: 'No order found with that ID' })
        return send(res, 200, o)
      }
      if (col === 'orders' && M === 'POST' && (data.channel === 'online' || authed)) return send(res, 201, createOrder(data))

      // Admin endpoints
      if (!authed) return send(res, 401, { error: 'Please sign in' })
      if (col === 'db' && M === 'GET') return send(res, 200, db)
      if (col === 'reset' && M === 'POST') { db = seed(); save(); return send(res, 200, db) }
      if (col === 'settings' && M === 'PUT') { Object.assign(db.settings, data); save(); return send(res, 200, db.settings) }
      if (col === 'orders' && M === 'PATCH') {
        const o = db.orders.find((x) => x.id === id)
        if (!o) return send(res, 404, { error: 'Order not found' })
        if (data.status && data.status !== o.status) {
          if (data.status === 'Cancelled' && o.status !== 'Cancelled') o.items.forEach((i) => { const p = db.products.find((x) => x.id === i.pid); if (p) p.stock += i.qty })
          o.status = data.status
          o.history.push({ status: data.status, at: new Date().toISOString() })
        }
        save()
        return send(res, 200, o)
      }
      if (col === 'intake' && M === 'POST') {
        const p = db.products.find((x) => x.id === data.pid)
        if (!p) return send(res, 400, { error: 'Choose a product' })
        const qty = Math.max(1, Number(data.qty) || 0)
        p.stock += qty
        const rec = { id: uid('S'), date: new Date().toISOString(), pid: p.id, name: p.name, qty, cost: Number(data.cost) || 0, supplier: data.supplier || '', by: data.by || '' }
        db.intake.unshift(rec)
        save()
        return send(res, 201, rec)
      }
      if (COLS.includes(col)) {
        const list = db[col]
        if (M === 'POST') { const item = { ...data, id: data.id || uid(col[0].toUpperCase()) }; list.unshift(item); save(); return send(res, 201, item) }
        const i = list.findIndex((x) => x.id === id)
        if (i < 0) return send(res, 404, { error: 'Not found' })
        if (M === 'PUT') { list[i] = { ...list[i], ...data, id }; save(); return send(res, 200, list[i]) }
        if (M === 'DELETE') { list.splice(i, 1); save(); return send(res, 200, { ok: true }) }
      }
      send(res, 404, { error: 'Not found' })
    } catch (e) {
      send(res, 400, { error: e.message })
    }
  }
}

if (!process.env.VERCEL) http.createServer(handler).listen(PORT, '0.0.0.0', () => console.log(`Aurelle API running on http://localhost:${PORT}`))
