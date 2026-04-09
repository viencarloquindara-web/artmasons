'use client';

import React, { useEffect, useState } from 'react';

interface OrderItem {
  title?: string;
  price?: number;
  quantity?: number;
  currency?: string;
  size?: string;
}

interface Customer {
  name?: string;
  email?: string;
  address?: string;
  phone?: string;
}

interface Order {
  sessionId: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
  customer?: Customer;
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [artworkCount, setArtworkCount] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const [ordersRes, artworksRes] = await Promise.all([
          fetch('/api/admin/orders'),
          fetch('/api/admin/artworks?perPage=1'),
        ]);

        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setOrders(data.orders || []);
        }

        if (artworksRes.ok) {
          const data = await artworksRes.json();
          setArtworkCount(data.pagination?.totalInDb || 0);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const totalRevenue = paidOrders.reduce((sum, o) => {
    return sum + o.items.reduce((s, item) => s + (item.price || 0) * (item.quantity || 1), 0);
  }, 0);

  // Extract unique customers
  const customerMap = new Map<string, { name: string; email: string; orders: number; totalSpent: number; lastOrder: string }>();
  for (const order of orders) {
    const customer = order.customer as Customer;
    if (customer?.email) {
      const existing = customerMap.get(customer.email);
      const orderTotal = order.items.reduce((s, item) => s + (item.price || 0) * (item.quantity || 1), 0);
      if (existing) {
        existing.orders += 1;
        existing.totalSpent += order.status === 'paid' ? orderTotal : 0;
        if (order.createdAt > existing.lastOrder) existing.lastOrder = order.createdAt;
      } else {
        customerMap.set(customer.email, {
          name: customer.name || 'Unknown',
          email: customer.email,
          orders: 1,
          totalSpent: order.status === 'paid' ? orderTotal : 0,
          lastOrder: order.createdAt,
        });
      }
    }
  }
  const customers = Array.from(customerMap.values()).sort((a, b) => b.lastOrder.localeCompare(a.lastOrder));

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className="admin-loading-spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title">Dashboard</h1>
        <p className="admin-page-subtitle">Overview of your store performance</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{artworkCount}</div>
          <div className="admin-stat-label">Total Artworks</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{totalOrders}</div>
          <div className="admin-stat-label">Total Orders</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{paidOrders.length}</div>
          <div className="admin-stat-label">Paid Orders</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">
            {totalRevenue > 0 ? `${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : '0'}
          </div>
          <div className="admin-stat-label">Revenue (AED)</div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="admin-card">
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>
          Customers
          <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 500, color: '#64748b' }}>
            {customers.length} total
          </span>
        </h2>

        {customers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 12px', opacity: 0.4 }}>
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
            <p>No customer data yet. Orders will appear here after purchases.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Last Order</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.email}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: '#94a3b8' }}>{c.email}</td>
                    <td>
                      <span className="admin-badge admin-badge-blue">{c.orders}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: '#fbbf24' }}>
                      AED {c.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </td>
                    <td style={{ color: '#94a3b8', fontSize: 13 }}>
                      {new Date(c.lastOrder).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="admin-card" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>
          Recent Orders
          <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 500, color: '#64748b' }}>
            {orders.length} total
          </span>
        </h2>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
            <p>No orders yet.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 20).map((order) => {
                  const customer = order.customer as Customer;
                  return (
                    <tr key={order.sessionId}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#94a3b8' }}>
                        {order.sessionId?.slice(0, 20)}...
                      </td>
                      <td>{customer?.name || customer?.email || '—'}</td>
                      <td>
                        <span className={`admin-badge ${
                          order.status === 'paid' ? 'admin-badge-emerald' :
                          order.status === 'pending' ? 'admin-badge-amber' :
                          'admin-badge-red'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{order.items?.length || 0} items</td>
                      <td style={{ color: '#94a3b8', fontSize: 13 }}>
                        {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
