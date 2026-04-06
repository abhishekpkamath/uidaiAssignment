import { useReducer } from "react";
import { fetchPublicKey, submitEncryptedData } from "../services/apiService";
import { importPublicKey, encryptData } from "../services/cryptoService";

const initialState = {
  loading: false,
  error: null,
  success: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "START":
      return { loading: true, error: null, success: false };
    case "SUCCESS":
      return { loading: false, error: null, success: true };
    case "ERROR":
      return { loading: false, error: action.payload, success: false };
    default:
      return state;
  }
}

export function useSecureSubmit() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const submit = async (formData) => {
    dispatch({ type: "START" });

    try {
      // Step 1: Fetch Public Key
      const { publicKey } = await fetchPublicKey();

      // Step 2: Import Key
      const key = await importPublicKey(publicKey);

      // Step 3: Encrypt Data (field names must match backend DecryptedPayload)
      const encrypted = await encryptData(key, {
        name: formData.name,
        aadharNumber: formData.aadhaar,
        deviceID: formData.deviceId,
      });

      // Step 4: Send to backend
      await submitEncryptedData(encrypted);

      dispatch({ type: "SUCCESS" });
    } catch (err) {
      console.error("Secure submit error:", err);
      dispatch({ type: "ERROR", payload: err.message });
    }
  };

  return { ...state, submit };
}