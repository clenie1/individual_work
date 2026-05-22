import React, { useState, useEffect } from 'react';

function Home() {
  const [stats, setStats] = useState({ students: 0, classes: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const studentsRes = await fetch('http://localhost:5000/api/students');
      const classesRes = await fetch('http://localhost:5000/api/classes');
      const studentsData = await studentsRes.json();
      const classesData = await classesRes.json();
      
      if (studentsData.success && classesData.success) {
        setStats({
          students: studentsData.data.length,
          classes: classesData.data.length
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Welcome to School Management System
          </h1>
          <p className="text-gray-600 mb-6">
            Manage your students and classes efficiently
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-blue-800">📚 Total Classes</h2>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.classes}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-green-800">👨‍🎓 Total Students</h2>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.students}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;