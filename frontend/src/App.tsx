import React from 'react';
import { Link, Route, Routes, Navigate } from 'react-router-dom';
import { BookingFlow } from './pages/BookingFlow';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg">Sunshine Coast Holiday Parks</Link>
          <nav className="space-x-4">
            <Link to="/book" className="text-blue-600">Book</Link>
            <Link to="/admin" className="text-blue-600">Admin</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Navigate to="/book" />} />
          <Route path="/book" element={<BookingFlow />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

