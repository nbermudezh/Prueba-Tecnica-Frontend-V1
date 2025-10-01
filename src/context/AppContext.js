import { createContext, useState } from "react";
import users from "../data/users.json";
import funds from "../data/funds.json";
import { v4 as uuidv4 } from "uuid";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [userSubscriptions, setUserSubscriptions] = useState([]);

  const saveUserData = (username, data) => {
    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    usersData[username] = { ...usersData[username], ...data };
    localStorage.setItem("usersData", JSON.stringify(usersData));
  };

  const getAllUsers = () => {
    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    const defaultUsers = {};
    users.forEach((u) => {
      defaultUsers[u.username] = u;
    });
    return { ...defaultUsers, ...usersData };
  };

  const saveTransactions = (username, txs) => {
    setTransactions(txs);
    localStorage.setItem(`transactions_${username}`, JSON.stringify(txs));
  };

  const saveSubscriptions = (username, subs) => {
    setUserSubscriptions(subs);
    localStorage.setItem(`subs_${username}`, JSON.stringify(subs));
  };

  const loadUserData = (username, baseUser) => {
    const storedSaldo = localStorage.getItem(`saldo_${username}`);
    const storedTx = localStorage.getItem(`transactions_${username}`);
    const storedSubs = localStorage.getItem(`subs_${username}`);

    const userWithSaldo = {
      ...baseUser,
      username,
      saldo: storedSaldo ? parseInt(storedSaldo, 10) : baseUser.saldo || 0,
    };

    setCurrentUser(userWithSaldo);
    setTransactions(storedTx ? JSON.parse(storedTx) : []);
    setUserSubscriptions(storedSubs ? JSON.parse(storedSubs) : []);
  };

  //login
  const login = (username, password) => {
    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    const localUser = usersData[username];

    if (localUser && localUser.password === password) {
      loadUserData(username, localUser);
      return true;
    }

    const user = users.find(
      (u) => u.username === username && u.password === password
    );
    if (!user) return false;

    loadUserData(user.username, user);
    return true;
  };

  //Logout
  const logout = () => {
    setCurrentUser(null);
    setTransactions([]);
    setUserSubscriptions([]);
  };

  //Cambio de contraseña
  const changePassword = (oldPassword, newPassword) => {
    if (!currentUser || oldPassword !== currentUser.password) {
      alert("La contraseña actual es incorrecta");
      return false;
    }
    const updatedUser = { ...currentUser, password: newPassword };
    setCurrentUser(updatedUser);
    saveUserData(currentUser.username, updatedUser);
    alert("Contraseña actualizada con éxito");
    return true;
  };

  //suscribirse a un fondo
  const subscribeToFund = (fundId, notifyBy) => {
    if (!currentUser) return alert("Debe iniciar sesión");

    // Validacion global: saldo mínimo requerido para suscribirse
    if (currentUser.saldo < 500000) {
      return alert(
        "El saldo disponible es menor a $500.000, no puede suscribirse a ningún fondo"
      );
    }

    const fund = funds.find((f) => f.id === fundId);
    if (!fund) return;

    if (userSubscriptions.includes(fund.id))
      return alert(`Ya está suscrito al fondo ${fund.nombre}`);

    //Validacion especifica del fondo
    if (currentUser.saldo < fund.minimo)
      return alert(`No tiene saldo suficiente para el fondo ${fund.nombre}`);

    const updatedUser = { ...currentUser, saldo: currentUser.saldo - fund.minimo };
    setCurrentUser(updatedUser);
    localStorage.setItem(`saldo_${currentUser.username}`, updatedUser.saldo);

    const tx = {
      id: uuidv4(),
      usuario: currentUser.username,
      tipo: "APERTURA",
      fondo: fund.nombre,
      monto: fund.minimo,
      fecha: new Date().toLocaleString(),
    };

    saveTransactions(currentUser.username, [...transactions, tx]);
    saveSubscriptions(currentUser.username, [...userSubscriptions, fundId]);

    alert(`Suscripción exitosa. Se notificó por ${notifyBy}`);
  };

  //Cancelar un fondo
  const cancelFund = (fundId) => {
    if (!currentUser) return alert("Debe iniciar sesión");

    const fund = funds.find((f) => f.id === fundId);
    if (!fund) return;

    if (!userSubscriptions.includes(fundId))
      return alert(`No está suscrito al fondo ${fund.nombre}`);

    const newSubs = userSubscriptions.filter((id) => id !== fundId);
    saveSubscriptions(currentUser.username, newSubs);

    const updatedUser = { ...currentUser, saldo: currentUser.saldo + fund.minimo };
    setCurrentUser(updatedUser);
    localStorage.setItem(`saldo_${currentUser.username}`, updatedUser.saldo);

    const tx = {
      id: uuidv4(),
      usuario: currentUser.username,
      tipo: "CANCELACION",
      fondo: fund.nombre,
      monto: fund.minimo,
      fecha: new Date().toLocaleString(),
    };

    saveTransactions(currentUser.username, [...transactions, tx]);
    alert("Cancelación exitosa");
  };

  //Reset de datos (solo Admin)
  const resetData = () => {
    if (!currentUser) return;
    ["saldo", "transactions", "subs"].forEach((key) =>
      localStorage.removeItem(`${key}_${currentUser.username}`)
    );

    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    delete usersData[currentUser.username];
    localStorage.setItem("usersData", JSON.stringify(usersData));

    alert("Datos reseteados. Vuelve a iniciar sesión.");
    window.location.reload();
  };

  //Crear usuario
  const createUser = (newUser) => {
    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    if (usersData[newUser.username]) {
      alert("El usuario ya existe");
      return false;
    }
    usersData[newUser.username] = newUser;
    localStorage.setItem("usersData", JSON.stringify(usersData));
    alert("Usuario creado con éxito");
    return true;
  };

  //Eliminar usuario
  const deleteUser = (username) => {
    const usersData = JSON.parse(localStorage.getItem("usersData")) || {};
    if (!usersData[username]) {
      alert("El usuario no existe");
      return false;
    }
    delete usersData[username];
    localStorage.setItem("usersData", JSON.stringify(usersData));

    ["saldo", "transactions", "subs"].forEach((key) =>
      localStorage.removeItem(`${key}_${username}`)
    );

    alert(`Usuario ${username} eliminado con éxito`);
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        changePassword,
        funds,
        transactions,
        userSubscriptions,
        subscribeToFund,
        cancelFund,
        resetData,
        createUser,
        deleteUser,
        getAllUsers,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
