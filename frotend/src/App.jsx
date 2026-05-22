// App.jsx
import { useState } from 'react';
import Login_form from './components/Login_form';
import Create_account from './components/Create_account';
import Dashboard from './components/Dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('Login_form');

  const showpage = (page) => {
    setCurrentPage(page);
  };

  return (
    <div>
      {currentPage === 'Login_form' && <Login_form showpage={showpage} />}
      {currentPage === 'Create_account' && <Create_account showpage={showpage} />}
      {currentPage === 'Dashboard' && <Dashboard showpage={showpage} />}
    </div>
  );
}

export default App;