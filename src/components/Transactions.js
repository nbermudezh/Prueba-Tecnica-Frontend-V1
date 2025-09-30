export default function Transactions({ transactions }) {
  return (
    <div>
      <ul>
        {transactions.map((t) => (
          <li key={t.id}>
            {t.tipo} en {t.fondo} - {t.monto} COP ({t.fecha})
          </li>
        ))}
      </ul>
    </div>
  );
}
