const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`

export function seed() {
  const products = [
    { id: 'P101', name: 'Rosewood Silk Saree', category: 'Sarees', price: 8490, mrp: 9990, stock: 12, minStock: 4, tag: 'Bestseller', img: U('photo-1610030469983-98e550d6193c'), desc: 'Pure Banarasi silk with antique zari border, finished with a hand-rolled pallu.' },
    { id: 'P102', name: 'Ivory Chikankari Kurta', category: 'Kurtas', price: 2890, mrp: 3490, stock: 24, minStock: 6, tag: 'New', img: U('photo-1583391733956-3750e0ff4e8b'), desc: 'Hand-embroidered Lucknowi chikankari on breathable cotton mul.' },
    { id: 'P103', name: 'Midnight Velvet Gown', category: 'Dresses', price: 6790, mrp: 7990, stock: 3, minStock: 4, tag: 'Limited', img: U('photo-1566174053879-31528523f8ae'), desc: 'Floor-length velvet gown with a sculpted bodice and soft flare.' },
    { id: 'P104', name: 'Blush Floral Midi', category: 'Dresses', price: 3290, mrp: 3990, stock: 20, minStock: 5, tag: 'New', img: U('photo-1572804013309-59a88b7e92f1'), desc: 'Airy georgette midi with delicate floral print and a cinched waist.' },
    { id: 'P105', name: 'Scarlet Evening Dress', category: 'Dresses', price: 5490, mrp: 6290, stock: 9, minStock: 4, tag: '', img: U('photo-1595777457583-95e059d581b8'), desc: 'A statement red silhouette in fluid crepe for evenings that matter.' },
    { id: 'P106', name: 'Gilded Bridal Lehenga', category: 'Lehengas', price: 24990, mrp: 28990, stock: 2, minStock: 2, tag: 'Couture', img: U('photo-1617627143750-d86bc21e42bb'), desc: 'Hand-worked zardozi lehenga with a double dupatta, made to order in 3 weeks.' },
    { id: 'P107', name: 'Sage Linen Co-ord', category: 'Co-ords', price: 3990, mrp: 4590, stock: 15, minStock: 5, tag: '', img: U('photo-1485968579580-b6d095142e6e'), desc: 'Relaxed linen shirt and wide-leg trousers in a calming sage.' },
    { id: 'P108', name: 'Camel Wrap Coat', category: 'Co-ords', price: 7490, mrp: 8490, stock: 7, minStock: 3, tag: '', img: U('photo-1539109136881-3be0616acf4b'), desc: 'Double-faced wool blend wrap coat with a tie belt.' },
    { id: 'P109', name: 'Noir Leather Tote', category: 'Accessories', price: 4590, mrp: 5290, stock: 11, minStock: 4, tag: '', img: U('photo-1584917865442-de89df76afd3'), desc: 'Structured full-grain leather tote with gold-tone hardware.' },
    { id: 'P110', name: 'Pearl Strap Heels', category: 'Accessories', price: 3490, mrp: 3990, stock: 4, minStock: 4, tag: '', img: U('photo-1543163521-1bf539c55dd2'), desc: 'Satin block heels with a pearl-studded ankle strap.' },
    { id: 'P111', name: 'Terracotta Anarkali', category: 'Kurtas', price: 4890, mrp: 5690, stock: 13, minStock: 4, tag: 'Festive', img: U('photo-1609357605129-26f69add5d6e'), desc: 'Flared anarkali with mirror work yoke and a matching dupatta.' },
    { id: 'P112', name: 'Pastel Garden Dress', category: 'Dresses', price: 5990, mrp: 6990, stock: 8, minStock: 3, tag: 'New', img: U('photo-1496747611176-843222e1e57c'), desc: 'Featherlight organza dress with hand-painted florals and a soft tiered hem.' },
  ]

  const names = [
    ['Ananya Iyer', '9840012345', 'Chennai'], ['Priya Raman', '9876543210', 'Coimbatore'], ['Meera Nair', '9895011122', 'Kochi'],
    ['Kavya Reddy', '9900123456', 'Hyderabad'], ['Divya Menon', '9847055566', 'Bengaluru'], ['Sneha Kapoor', '9811022233', 'Delhi'],
    ['Lakshmi Subramaniam', '9443067890', 'Madurai'], ['Riya Sharma', '9820045678', 'Mumbai'], ['Harini Krishnan', '9789012345', 'Chennai'],
    ['Aditi Joshi', '9922334455', 'Pune'], ['Nithya Prakash', '9363012345', 'Trichy'], ['Fathima Rizwana', '9500112233', 'Chennai'],
  ]
  const employees = [
    { id: 'E1', name: 'Revathi S', role: 'Store Manager', phone: '9840098400', salary: 42000, joined: '2022-04-11', active: true },
    { id: 'E2', name: 'Karthik M', role: 'Billing Executive', phone: '9840011100', salary: 24000, joined: '2023-01-09', active: true },
    { id: 'E3', name: 'Sowmya R', role: 'Stylist', phone: '9840022200', salary: 28000, joined: '2023-06-15', active: true },
    { id: 'E4', name: 'Arun Kumar', role: 'Inventory', phone: '9840033300', salary: 22000, joined: '2024-02-01', active: true },
    { id: 'E5', name: 'Deepa V', role: 'Tailor', phone: '9840044400', salary: 26000, joined: '2021-11-20', active: false },
  ]

  let r = 7
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  const pick = (a) => a[Math.floor(rnd() * a.length)]
  const statuses = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered']
  const orders = []
  const customers = {}
  let seqOrder = 10001, seqBill = 5001
  const now = Date.now()
  for (let d = 40; d >= 0; d--) {
    const count = 1 + Math.floor(rnd() * (d < 7 ? 4 : 3))
    for (let k = 0; k < count; k++) {
      const date = new Date(now - d * 864e5 - rnd() * 8 * 36e5).toISOString()
      const channel = rnd() > 0.45 ? 'online' : 'store'
      const [name, phone, city] = pick(names)
      const items = []
      const n = 1 + Math.floor(rnd() * 2)
      for (let j = 0; j < n; j++) {
        const p = pick(products.filter((x) => x.price < 20000))
        if (!items.find((i) => i.pid === p.id)) items.push({ pid: p.id, name: p.name, price: p.price, qty: 1, size: pick(['S', 'M', 'L', 'Free']) })
      }
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
      const discount = channel === 'store' && rnd() > 0.7 ? 300 : 0
      const gst = Math.round((subtotal - discount) * 0.05)
      const total = subtotal - discount + gst
      let status = 'Delivered'
      if (channel === 'online') status = d > 5 ? (rnd() > 0.93 ? 'Cancelled' : 'Delivered') : statuses[Math.min(4, Math.floor(rnd() * (6 - d)))]
      orders.unshift({
        id: 'AU' + seqOrder++, billNo: 'INV-' + seqBill++, date, channel, status,
        history: [{ status, at: date }],
        customer: { name, phone, email: name.split(' ')[0].toLowerCase() + '@mail.com', city, address: channel === 'online' ? '12, Gandhi Street' : '' },
        items, subtotal, discount, gst, shipping: 0, total,
        payment: channel === 'online' ? pick(['UPI', 'Card', 'COD']) : pick(['Cash', 'UPI', 'Card']),
        staff: channel === 'store' ? pick(['Revathi S', 'Karthik M', 'Sowmya R']) : '',
      })
      if (status !== 'Cancelled') {
        const c = (customers[phone] ||= { id: 'C' + phone.slice(-4), name, phone, email: name.split(' ')[0].toLowerCase() + '@mail.com', city, since: date, orders: 0, spent: 0, last: date })
        c.orders++; c.spent += total; c.last = date
      }
    }
  }

  const intake = products.slice(0, 6).map((p, i) => ({ id: 'S' + i, date: new Date(now - (i * 4 + 2) * 864e5).toISOString(), pid: p.id, name: p.name, qty: 6 + i * 2, cost: Math.round(p.price * 0.55), supplier: pick(['Kanchi Weavers', 'Jaipur Prints Co.', 'Surat Silk House']), by: 'Arun Kumar' }))

  return {
    settings: {
      storeName: 'Aurelle', gst: 5, shipping: 99, freeShipAbove: 2999,
      phone: '+91 98400 12345', address: '24, Khader Nawaz Khan Road, Nungambakkam, Chennai 600006', gstin: '33ABCDE1234F1Z5',
      adminUser: 'admin', adminPass: 'aurelle123',
      hero: U('photo-1617627143750-d86bc21e42bb', 1600),
      banner: U('photo-1490481651871-ab68de25d43d', 1600),
    },
    seq: { order: seqOrder, bill: seqBill },
    products, orders, employees, intake,
    customers: Object.values(customers).sort((a, b) => b.spent - a.spent),
  }
}
