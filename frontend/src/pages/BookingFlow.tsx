import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

type Park = { id: string; name: string };
type Site = { id: string; site_number: string; type: string };

export function BookingFlow() {
  const [parks, setParks] = useState<Park[]>([]);
  const [selectedPark, setSelectedPark] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    axios.get(`${API}/parks`).then(r => setParks(r.data));
  }, []);

  async function searchAvailability() {
    if (!selectedPark || !checkIn || !checkOut) return;
    const r = await axios.get(`${API}/bookings/availability`, {
      params: { parkId: selectedPark, checkIn, checkOut }
    });
    setSites(r.data);
  }

  async function createBooking() {
    setCreating(true);
    try {
      // create or get customer
      const customer = await axios.post(`${API}/customers`, {
        firstName: 'Web',
        lastName: 'Customer',
        email: customerEmail
      });
      const r = await axios.post(`${API}/bookings`, {
        customerId: customer.data.id,
        parkId: selectedPark,
        siteId: selectedSite,
        checkIn,
        checkOut,
        source: 'online'
      });
      setMessage(`Booking created: ${r.data.id}`);
    } catch (e: any) {
      setMessage(e?.response?.data?.error || 'Failed to create booking');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Make a Booking</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium">Park</label>
          <select value={selectedPark} onChange={e => setSelectedPark(e.target.value)} className="mt-1 border rounded p-2 w-full">
            <option value="">Select park</option>
            {parks.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Check-in</label>
          <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} className="mt-1 border rounded p-2 w-full" />
        </div>
        <div>
          <label className="block text-sm font-medium">Check-out</label>
          <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} className="mt-1 border rounded p-2 w-full" />
        </div>
        <button onClick={searchAvailability} className="bg-blue-600 text-white rounded px-4 py-2">Search</button>
      </div>

      {sites.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-medium">Available Sites</h2>
          <select value={selectedSite} onChange={e => setSelectedSite(e.target.value)} className="border rounded p-2 w-full">
            <option value="">Select site</option>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.site_number} ({s.type})</option>
            ))}
          </select>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium">Customer Email</label>
              <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} className="mt-1 border rounded p-2 w-full" placeholder="you@example.com" />
            </div>
            <button disabled={!selectedSite || !customerEmail || creating} onClick={createBooking} className="bg-green-600 text-white rounded px-4 py-2 disabled:opacity-50">Create Booking</button>
          </div>
        </div>
      )}

      {message && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">{message}</div>
      )}
    </div>
  );
}

