import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

type RevenuePoint = { day: string; revenue_cents: number };

export function AdminDashboard() {
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    // demo login: seeded admin
    axios
      .post(`${API}/auth/login`, { email: 'admin@parks.example', password: 'admin123' })
      .then(r => {
        setToken(r.data.token);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API}/reports/revenue`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setRevenue(r.data));
    axios
      .get(`${API}/messages/templates`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setTemplates(r.data));
  }, [token]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded p-4">
          <h2 className="font-medium mb-3">Revenue (last 30 days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue_cents" stroke="#2563eb" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (!token) return;
                window.open(`${API}/exports/bookings.csv`, '_blank');
              }}
              className="text-blue-600"
            >
              Export bookings CSV
            </a>
          </div>
        </div>

        <div className="bg-white border rounded p-4">
          <h2 className="font-medium mb-3">Message Templates</h2>
          <ul className="space-y-2">
            {templates.map(t => (
              <li key={t.id} className="p-2 border rounded">
                <div className="font-medium">{t.name}</div>
                <div className="text-sm text-gray-600">Key: {t.key} | Channel: {t.channel}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

