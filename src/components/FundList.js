import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

export default function FundList() {
  const { funds, subscribeToFund, cancelFund, userSubscriptions, currentUser } =
    useContext(AppContext);
  const [notifyBy, setNotifyBy] = useState("email");

  const canOperate = currentUser?.role === "ADMIN" || currentUser?.role === "CLIENTE";

  return (
    <div>
      <h2>Fondos disponibles</h2>
      {canOperate && (
        <label>
          Notificar por:
          <select value={notifyBy} onChange={(e) => setNotifyBy(e.target.value)}>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
          </select>
        </label>
      )}

      <ul>
        {funds.map((f) => {
          const subscribed = userSubscriptions.includes(f.id);
          return (
            <li key={f.id}>
              {f.nombre} (mínimo {f.minimo} COP) — {f.categoria}
              {canOperate && (
                <>
                  <button
                    disabled={subscribed}
                    onClick={() => subscribeToFund(f.id, notifyBy)}
                  >
                    Suscribirse
                  </button>
                  <button
                    disabled={!subscribed}
                    onClick={() => cancelFund(f.id)}
                  >
                    Cancelar
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}