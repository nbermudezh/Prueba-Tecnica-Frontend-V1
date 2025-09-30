import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

export default function ChangePassword() {
  const { changePassword } = useContext(AppContext);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const handleChange = () => {
    if (newPass.length < 4) {
      alert("La nueva contraseña debe tener al menos 4 caracteres");
      return;
    }
    changePassword(oldPass, newPass);
    setOldPass("");
    setNewPass("");
  };

  return (
    <div>
      <h3>🔑 Cambiar contraseña</h3>
      <input
        type="password"
        placeholder="Contraseña actual"
        value={oldPass}
        onChange={(e) => setOldPass(e.target.value)}
      />
      <input
        type="password"
        placeholder="Nueva contraseña"
        value={newPass}
        onChange={(e) => setNewPass(e.target.value)}
      />
      <button onClick={handleChange}>Actualizar</button>
    </div>
  );
}
