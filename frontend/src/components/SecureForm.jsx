import { useState } from "react";
import { useSecureSubmit } from "../hooks/userSecureSubmit";

export default function SecureForm() {
  const [form, setForm] = useState({
    name: "",
    aadhaar: "",
    deviceId: "",
  });

  const { loading, error, success, submit } = useSecureSubmit();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit(form);
  };

  return (
    <div>
      <h2 className="text-center mb-2">Secure Aadhaar Submission</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="aadhaar">Mock Aadhaar Number</label>
        <input
          id="aadhaar"
          name="aadhaar"
          placeholder="Mock Aadhaar Number"
          value={form.aadhaar}
          onChange={handleChange}
          required
        />

        <label htmlFor="deviceId">Device ID</label>
        <input
          id="deviceId"
          name="deviceId"
          placeholder="Device ID"
          value={form.deviceId}
          onChange={handleChange}
          required
        />

        <button className="mt-2" type="submit" disabled={loading}>
          {loading ? "Encrypting & Submitting..." : "Submit"}
        </button>
      </form>

      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}
      {success && <p style={{ color: "green", marginTop: 12 }}>Submitted successfully!</p>}
    </div>
  );
}