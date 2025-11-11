
import React, { useState, useCallback } from 'react';
import LoginPage from './components/LoginPage';
import AnalysisPage from './components/AnalysisPage';
import { User } from './types';
import { USERS } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  if (!currentUser) {
    return <LoginPage users={USERS} onLogin={handleLogin} />;
  }

  return <AnalysisPage user={currentUser} onLogout={handleLogout} />;
};

export default App;
