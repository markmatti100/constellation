import Constellation from "./Constellation";
import { contacts } from "./data";
import "./App.css";

export default function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Constellation</h1>
        <p>{contacts.length} contacts · grouped by company</p>
      </header>
      <Constellation contacts={contacts} />
    </main>
  );
}