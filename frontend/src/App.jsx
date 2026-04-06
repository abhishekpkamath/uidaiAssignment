import { Routes, Route } from "react-router-dom";

// Feature
import SecureForm from "./components/SecureForm";

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<SecureForm />} />
      </Routes>
    </div>
  );
}

export default App;