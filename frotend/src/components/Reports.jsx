import React, { useState, useEffect } from 'react';

function Reports() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportType, setReportType] = useState('all');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const studentsResponse = await fetch('http://localhost:5000/api/students');
      const studentsResult = await studentsResponse.json();
      const classesResponse = await fetch('http://localhost:5000/api/classes');
      const classesResult = await classesResponse.json();
      
      if (studentsResult.success && classesResult.success) {
        setStudents(studentsResult.data || []);
        setClasses(classesResult.data || []);
      } else {
        setError('Failed to load data');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const totalStudents = students.length;
  const totalClasses = classes.length;
  const studentsWithoutClass = students.filter(s => !s.class_id).length;
  const studentsWithClass = totalStudents - studentsWithoutClass;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-gray-600">Loading report data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md text-center">
          <div className="text-red-600 text-xl mb-2">⚠️ Error</div>
          <div className="text-gray-700">{error}</div>
          <button 
            onClick={fetchAllData}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Report Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Student Management Report</h1>
              <p className="text-gray-600 mt-1">Generated on: {new Date().toLocaleString()}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={fetchAllData}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
          
          {/* Report Type Filter */}
          <div className="flex gap-2 mt-4 border-t pt-4 flex-wrap">
            <button
              onClick={() => setReportType('all')}
              className={`px-4 py-2 rounded transition ${
                reportType === 'all' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Reports
            </button>
            <button
              onClick={() => setReportType('students')}
              className={`px-4 py-2 rounded transition ${
                reportType === 'students' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Students Only
            </button>
            <button
              onClick={() => setReportType('classes')}
              className={`px-4 py-2 rounded transition ${
                reportType === 'classes' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Classes Only
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        {(reportType === 'all' || reportType === 'students') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-gray-600 text-sm">Total Students</div>
              <div className="text-3xl font-bold text-blue-600">{totalStudents}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-gray-600 text-sm">Total Classes</div>
              <div className="text-3xl font-bold text-green-600">{totalClasses}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-gray-600 text-sm">Students with Class</div>
              <div className="text-3xl font-bold text-purple-600">{studentsWithClass}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-gray-600 text-sm">Students without Class</div>
              <div className="text-3xl font-bold text-orange-600">{studentsWithoutClass}</div>
            </div>
          </div>
        )}

        {/* Student Details Table */}
        {(reportType === 'all' || reportType === 'students') && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Student Details Report</h2>
            {students.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="border border-gray-300 px-4 py-2 text-left">Student ID</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Firstname</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Lastname</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Class Level</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Department</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.student_id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2">{student.student_id}</td>
                        <td className="border border-gray-300 px-4 py-2">{student.firstname}</td>
                        <td className="border border-gray-300 px-4 py-2">{student.lastname}</td>
                        <td className="border border-gray-300 px-4 py-2">{student.level || 'Not Assigned'}</td>
                        <td className="border border-gray-300 px-4 py-2">{student.department || 'Not Assigned'}</td>
                        <td className="border border-gray-300 px-4 py-2">
                          {student.class_id ? (
                            <span className="text-green-600 font-semibold">✓ Enrolled</span>
                          ) : (
                            <span className="text-orange-600 font-semibold">⚠ Not Enrolled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No student data available</p>
            )}
          </div>
        )}

        {/* Class Details Table */}
        {(reportType === 'all' || reportType === 'classes') && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800"> Class Details Report</h2>
            {classes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="border border-gray-300 px-4 py-2 text-left">Class ID</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Level</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Department</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Total Students</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((cls) => (
                      <tr key={cls.class_id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2">{cls.class_id}</td>
                        <td className="border border-gray-300 px-4 py-2">{cls.level}</td>
                        <td className="border border-gray-300 px-4 py-2">{cls.department}</td>
                        <td className="border border-gray-300 px-4 py-2">
                          <span className="font-semibold">{students.filter(s => s.class_id === cls.class_id).length}</span>
                         </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {students.filter(s => s.class_id === cls.class_id).length > 0 ? (
                            <span className="text-green-600 font-semibold">Active</span>
                          ) : (
                            <span className="text-gray-500">Empty</span>
                          )}
                         </td>
                       </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No class data available</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;