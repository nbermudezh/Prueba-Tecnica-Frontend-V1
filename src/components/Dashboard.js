import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import users from "../data/users.json";

function Dashboard() {
  const {
    currentUser,
    logout,
    funds,
    transactions,
    userSubscriptions,
    subscribeToFund,
    cancelFund,
    changePassword,
    resetData,
    createUser,
    deleteUser,
    getAllUsers,
  } = useContext(AppContext);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  const canOperate =
    currentUser?.role === "ADMIN" || currentUser?.role === "CLIENTE";

  const getUserTransactions = (username) => {
    return JSON.parse(localStorage.getItem(`transactions_${username}`) || "[]");
  };

  const getUserSubscriptions = (username) => {
    return JSON.parse(localStorage.getItem(`subs_${username}`) || "[]");
  };

  return (
    <div>
      {/* Navbar */}
      <div className="navbar">
        <h2>Bienvenido, {currentUser.username}</h2>
        <div>
          {currentUser.role === "ADMIN" && (
            <button
              onClick={resetData}
              style={{ marginRight: 10, background: "#f39c12" }}
            >
              🔄 Resetear datos
            </button>
          )}
          <button onClick={logout}>Cerrar sesión</button>
        </div>
      </div>

      {/* Vista ADMIN y CLIENTE */}
      {canOperate && (
        <>
          <div className="card">
            <h3>Saldo disponible: ${currentUser.saldo.toLocaleString()}</h3>
          </div>

          <div className="card">
            <h3>Fondos disponibles</h3>
            <table>
              <thead>
                <tr>
                  <th>Fondo</th>
                  <th>Mínimo</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((fund) => {
                  const subscribed = userSubscriptions.includes(fund.id);
                  return (
                    <tr key={fund.id}>
                      <td>{fund.nombre}</td>
                      <td>${fund.minimo.toLocaleString()}</td>
                      <td>
                        {subscribed ? (
                          <button onClick={() => cancelFund(fund.id)}>
                            Cancelar
                          </button>
                        ) : (
                          <button onClick={() => subscribeToFund(fund.id, "email")}>
                            Suscribir
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3>Historial de transacciones</h3>
            {transactions.length === 0 ? (
              <p>No hay transacciones registradas.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Fondo</th>
                    <th>Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.id}</td>
                      <td>{tx.fecha}</td>
                      <td>{tx.tipo}</td>
                      <td>{tx.fondo}</td>
                      <td>${tx.monto.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Vista CONSULTOR */}
      {currentUser.role === "CONSULTOR" && (
        <div className="card">
          <h3>Consulta de usuarios</h3>
          <label>Seleccionar usuario: </label>
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            <option value="">-- Seleccione --</option>
            {users
              .filter((u) => u.username !== currentUser.username)
              .map((u) => (
                <option key={u.username} value={u.username}>
                  {u.username} ({u.role})
                </option>
              ))}
          </select>

          {selectedUser && (
            <div style={{ marginTop: "15px" }}>
              <h4>Transacciones de {selectedUser}</h4>
              {getUserTransactions(selectedUser).length === 0 ? (
                <p>No hay transacciones registradas.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Fondo</th>
                      <th>Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getUserTransactions(selectedUser).map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.id}</td>
                        <td>{tx.fecha}</td>
                        <td>{tx.tipo}</td>
                        <td>{tx.fondo}</td>
                        <td>${tx.monto.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <h4>Suscripciones activas</h4>
              {getUserSubscriptions(selectedUser).length === 0 ? (
                <p>No tiene suscripciones activas.</p>
              ) : (
                <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                  {getUserSubscriptions(selectedUser).map((fundId) => {
                    const fund = funds.find((f) => f.id === fundId);
                    return <li key={fundId}>{fund?.nombre || fundId}</li>;
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cambio de contraseña */}
      <div className="card">
        <h3>Cambiar contraseña</h3>
        <input
          type="password"
          placeholder="Contraseña actual"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Nueva contraseña"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <button
          onClick={() => {
            changePassword(oldPassword, newPassword);
            setOldPassword("");
            setNewPassword("");
          }}
        >
          Actualizar
        </button>
      </div>

      {/* Gestión de usuarios (solo ADMIN) */}
      {currentUser.role === "ADMIN" && (
        <div className="card">
          <h3>Gestión de usuarios</h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const newUser = {
                username: form.username.value,
                password: form.password.value,
                role: form.role.value,
                saldo: parseInt(form.saldo.value, 10) || 0,
              };
              createUser(newUser);
              form.reset();
            }}
          >
            <input name="username" placeholder="Username" required />
            <input name="password" placeholder="Password" required />
            <select name="role">
              <option value="CLIENTE">Cliente</option>
              <option value="CONSULTOR">Consultor</option>
              <option value="ADMIN">Admin</option>
            </select>
            <input name="saldo" type="number" placeholder="Saldo inicial" />
            <button type="submit">Crear usuario</button>
          </form>

          <h4>Usuarios existentes</h4>
          <ul style={{ listStyle: "none", paddingLeft: 0 }}>
            {Object.values(getAllUsers())
              .filter((u) => u.username !== currentUser.username)
              .map((u) => (
                <li key={u.username}>
                  {u.username} ({u.role}) - Saldo: $
                  {u.saldo?.toLocaleString() || 0}
                  <button
                    style={{ marginLeft: 10, background: "#e74c3c" }}
                    onClick={() => deleteUser(u.username)}
                  >
                    Eliminar
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
