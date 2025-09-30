import { useContext } from "react";
import { AppContext } from "./context/AppContext";
import { AppProvider } from "./context/AppContext";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import "./App.css"; 

function App() {
  const { currentUser } = useContext(AppContext);

  return (
    <div className="app">
      {/* Si hay usuario logueado, se muestra el dashboard, si no el login */}
      {currentUser ? (
        <div className="container">
          <Dashboard />
        </div>
      ) : (
        <div className="container">
          <Login />
        </div>
      )}
    </div>
  );
}

// importante: envolver App con AppProvider
export default function Wrapper() {
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
}

