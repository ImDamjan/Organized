// api/auth.ts
import api from "./axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

async function applyAuthHeaderFromStorage() {
  const jwt = await AsyncStorage.getItem("jwt");
  if (jwt) {
    (api.defaults.headers.common as any)["Authorization"] = `Bearer ${jwt}`;
    console.log("[AUTH] Header set from storage (length):", jwt.length);
  } else {
    delete (api.defaults.headers.common as any)["Authorization"];
    console.log("[AUTH] No token in storage; Authorization header cleared");
  }
}

export async function checkAuth(): Promise<boolean> {
  console.log("[AUTH] checkAuth() start");
  await applyAuthHeaderFromStorage();

  const jwt = await AsyncStorage.getItem("jwt");
  const hasToken = !!jwt;
  console.log("[AUTH] hasToken:", hasToken);

  if (!hasToken) {
    // (RN obično nema cookie, ali nek ostane kao info)
    try {
      console.log("[AUTH] Trying /users/verify-login WITHOUT token...");
      await api.get("/users/verify-login");
      console.log("[AUTH] verify-login OK without token (cookie?)");
      return true;
    } catch (e) {
      console.log("[AUTH] verify-login failed without token:");
      return false;
    }
  }

  try {
    console.log("[AUTH] Trying /users/verify-login WITH token...");
    await api.get("/users/verify-login");
    console.log("[AUTH] verify-login OK (token valid)");
    return true;
  } catch (err: any) {
    const status = err?.response?.status;
    console.log("[AUTH] verify-login FAILED with token, status:", status, "error:", err?.message);
    if (status === 401 || status === 403) {
      console.log("[AUTH] Token invalid/expired → logging out");
      await logout(false);
      return false;
    }
    console.log("[AUTH] Network/server issue → keep user logged in");
    return true;
  }
}

export async function logout(callServer = true): Promise<void> {
  console.log("[AUTH] logout() callServer =", callServer);
  try {
    if (callServer) {
      await api.post("/users/logout", {}, { headers: { "X-No-Auth": "1" } });
    }
  } catch (e) {
    console.log("[AUTH] logout server call failed (ignored):");
  } finally {
    await AsyncStorage.multiRemove(["jwt", "email", "isPosetilac"]);
    delete (api.defaults.headers.common as any)["Authorization"];
    console.log("[AUTH] Cleared storage and Authorization header");
  }
}

export async function applyToken(token: string) {
  await AsyncStorage.setItem("jwt", token);
  (api.defaults.headers.common as any)["Authorization"] = `Bearer ${token}`;
  console.log("[AUTH] Token applied (length):", token.length);
}
