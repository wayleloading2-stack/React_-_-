import Login from "./Login";

export default function Register() {
  return (
    <Login register>
      <div className="pair">
        <label>Имя<input name="firstName" autoComplete="given-name" required /></label>
        <label>Фамилия<input name="lastName" autoComplete="family-name" required /></label>
      </div>
    </Login>
  );
}
