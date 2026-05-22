import React from 'react';

function Logout({ showpage }) {
  const handleLogout = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
      if (response.ok) {showpage('Login_form');
      }
    } catch (error) {console.error('Logout error:', error);showpage('Login_form');
    }
  };
  return (
    <button onClick={handleLogout}className="px-4 py-4 text-red-600 hover:text-red-700 transition">Logout
    </button>
  );
}

export default Logout;