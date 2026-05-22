import React, { useState, useEffect } from 'react';

function Student_form() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [formData, setFormData] = useState({
    student_id: null,
    firstname: '',
    lastname: '',
    class_id: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch data on component mount
  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/students');
      const result = await response.json();
      if (result.success) {
        setStudents(result.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/classes');
      const result = await response.json();
      if (result.success) {
        setClasses(result.data);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.firstname || !formData.lastname) {
      setMessage({ type: 'error', text: 'Firstname and lastname are required' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    try {
      let response;
      if (isEditing) {
        // Update existing student
        response = await fetch(`http://localhost:5000/api/students/${formData.student_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstname: formData.firstname,
            lastname: formData.lastname,
            class_id: formData.class_id || null
          })
        });
      } else {
        // Insert new student
        response = await fetch('http://localhost:5000/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstname: formData.firstname,
            lastname: formData.lastname,
            class_id: formData.class_id || null
          })
        });
      }

      const result = await response.json();
      
      if (result.success) {
        setMessage({ type: 'success', text: result.message });
        resetForm();
        fetchStudents(); // Refresh the list
      } else {
        setMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving student' });
    }
    
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleEdit = (student) => {
    setFormData({
      student_id: student.student_id,
      firstname: student.firstname,
      lastname: student.lastname,
      class_id: student.class_id || ''
    });
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/students/${id}`, {
          method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
          setMessage({ type: 'success', text: result.message });
          fetchStudents(); // Refresh the list
        } else {
          setMessage({ type: 'error', text: result.message });
        }
      } catch (error) {
        setMessage({ type: 'error', text: 'Error deleting student' });
      }
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: null,
      firstname: '',
      lastname: '',
      class_id: ''
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Form Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-xl font-bold mb-4 text-gray-800">
            {isEditing ? 'Edit Student' : 'Student Registration Form'}
          </h1>
          
          {message.text && (
            <div className={`mb-4 p-3 rounded ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.text}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-1 text-gray-700">Firstname</label>
                <input
                  type="text"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleInputChange}
                  placeholder="Enter firstname"
                  className="border border-gray-300 rounded px-3 py-1.5 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block mb-1 text-gray-700">Lastname</label>
                <input
                  type="text"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                  placeholder="Enter lastname"
                  className="border border-gray-300 rounded px-3 py-1.5 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block mb-1 text-gray-700">Class</label>
                <select
                  name="class_id"
                  value={formData.class_id}
                  onChange={handleInputChange}
                  className="border border-gray-300 rounded px-3 py-1.5 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Class</option>
                  {classes.map((classItem) => (
                    <option key={classItem.class_id} value={classItem.class_id}>
                      {classItem.level} - {classItem.department}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="bg-blue-500 text-white px-4 py-1.5 rounded hover:bg-blue-600 transition duration-200">
                {isEditing ? 'Update' : 'Save'}
              </button>
              {isEditing && (
                <button type="button" onClick={resetForm} className="bg-gray-500 text-white px-4 py-1.5 rounded hover:bg-gray-600 transition duration-200">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Display Students Table */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold mb-4 text-gray-800">Student List</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-gray-300 px-4 py-2 text-left">ID</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Firstname</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Lastname</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Class</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length > 0 ? (
                  students.map((student) => (
                    <tr key={student.student_id} className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-4 py-2">{student.student_id}</td>
                      <td className="border border-gray-300 px-4 py-2">{student.firstname}</td>
                      <td className="border border-gray-300 px-4 py-2">{student.lastname}</td>
                      <td className="border border-gray-300 px-4 py-2">
                        {student.level ? `${student.level} - ${student.department}` : 'Not Assigned'}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <button
                          onClick={() => handleEdit(student)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(student.student_id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="border border-gray-300 px-4 py-2 text-center">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Student_form;