import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

export default function Login() {
  const { login } = useContext(AppContext);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const success = login(form.username, form.password);
    if (!success) {
      setError("Usuario o contraseña incorrectos");
    } else {
      setError("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <h2>Iniciar sesión</h2>

      <input
        type="text"
        placeholder="Usuario"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
      />
      <br />

      <input
        type="password"
        placeholder="Contraseña"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      <br />

      <button type="submit">Ingresar</button>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}