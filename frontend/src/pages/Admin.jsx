import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Admin = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <div className="bg-white rounded-xl shadow-md p-6">
        <p className="text-gray-600">Welcome, {user?.email}</p>
        <p className="text-gray-600 mt-2">Admin panel coming soon...</p>
      </div>
    </div>
  );
};

export default Admin;