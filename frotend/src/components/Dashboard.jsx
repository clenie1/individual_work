import { useState } from "react";
import Class_form from "./Class_form";
import Student_form from "./Student_form";
import Home from "./Home";
import Reports from "./Reports";
import Logout from './Logout';

function Dashboard({ showpage }) {
  const [page, setPage] = useState("Home");

  const handleLogout = async () => {
    await fetch('http://localhost:5000/api/logout', { 
      method: 'POST', 
      credentials: 'include' 
    });
    showpage('Login');
  };

  return (
    <div>
      <div className="bg-blue-300 p-4">
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => setPage("Home")}
            className="px-4 py-2 bg-white rounded hover:bg-gray-100 transition"
          >
            Home
          </button>
          <button
            onClick={() => setPage("Student_form")}
            className="px-4 py-2 bg-white rounded hover:bg-gray-100 transition"
          >
            Add Student
          </button>
          <button
            onClick={() => setPage("Class_form")}
            className="px-4 py-2 bg-white rounded hover:bg-gray-100 transition"
          >
            Add Class
          </button>
          <button
            onClick={() => setPage("Reports")}
            className="px-4 py-2 bg-white rounded hover:bg-gray-100 transition"
          >
            View Report
          </button>
          <button
            onClick={<Logout showpage={showpage} />}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>
      
      <div className="p-4">
        {page === "Home" && <Home />}
        {page === "Student_form" && <Student_form />}
        {page === "Class_form" && <Class_form />}
        {page === "Reports" && <Reports />}
        {page === "Logout" && <Logout />}
      </div>
    </div>
  );
}

export default Dashboard;