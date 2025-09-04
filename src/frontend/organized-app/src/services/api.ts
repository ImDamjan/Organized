const mainUrl = import.meta.env.VITE_API_URL;

type methodType = "GET" | "POST" | "PUT" | "DELETE";

const fetchAPI = async (
  endpoint: string,
  method: methodType,
  body?: object | FormData,
  contentType = "json",
) => {
  const options: RequestInit = {
    method,
    credentials: "include",
    headers: {},
  };

  if (body) {
    if (contentType === "json" && !(body instanceof FormData)) {
      options.headers = {
        ...options.headers,
        "Content-Type": "application/json",
      };
      options.body = JSON.stringify(body);
    } else if (body instanceof FormData) {
      options.body = body;
    }
  }

  return fetch(`${mainUrl}/${endpoint}`, options);
};

export function getFilteredEvents({
  cities,
  searchValue,
  categories,
  datumOd,
  datumDo,
  pageNumber = 1,
  pageSize = 3,
}: {
  cities?: string[];
  searchValue?: string;
  categories?: string[];
  datumOd?: Date;
  datumDo?: Date;
  pageNumber?: number;
  pageSize?: number;
}) {
  const params = new URLSearchParams();

  if (cities?.length) {
    for (const city of cities) {
      params.append("cities", city);
    }
  }

  if (searchValue) params.append("searchValue", searchValue);
  if (categories?.length) params.append("categories", categories.join(","));
  if (datumOd) params.append("datumOd", datumOd.toISOString());
  if (datumDo) params.append("datumDo", datumDo.toISOString());
  if (pageNumber !== undefined)
    params.append("pageNumber", pageNumber.toString());
  if (pageSize !== undefined) params.append("pageSize", pageSize.toString());

  return fetchAPI(`events/filter?${params.toString()}`, "GET");
}

export async function getUserData() {
  const response = await fetchAPI("users/me", "GET");

  if (!response.ok) {
    throw new Error("Failed to fetch user data");
  }

  return response.json();
}

export async function updateUser(payload: FormData | object) {
  return fetchAPI(
    "users/update",
    "PUT",
    payload,
    payload instanceof FormData ? "formdata" : "json",
  ).then((response) => {
    if (!response.ok) {
      throw new Error("Failed to update user information");
    }
    return response.json();
  });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  const response = await fetchAPI("users/change-password", "PUT", {
    currentPassword,
    newPassword,
  });

  if (!response.ok) {
    throw new Error("Failed to change password");
  }

  return response.json();
}

export async function getEventById(id: string): Promise<IncomingDogadjaj> {
  return fetchAPI(`events/${id}`, "GET").then(async (response) => {
    if (!response.ok) {
      throw new Error("Failed to fetch event");
    }
    const data: IncomingDogadjaj = await response.json();
    return data;
  });
}

export async function login(email: string, lozinka: string) {
  return fetchAPI("Users/login", "POST", { email, lozinka }).then(
    (response) => {
      if (!response.ok) {
        throw new Error("Neuspešna prijava");
      }
      return response.json();
    },
  );
}

export async function logout() {
  return fetchAPI("Users/logout", "POST").then((response) => {
    if (!response.ok) {
      throw new Error("Neuspešna odjava");
    }
    return response.json();
  });
}

export async function verifyLogin() {
  return fetchAPI("Users/verify-login", "GET").then(async (response) => {
    if (!response.ok) return null;
    return await response.json();
  });
}

export async function handleEventPublish(payload: FormData | object) {
  return fetchAPI(
    "events",
    "POST",
    payload,
    payload instanceof FormData ? "formdata" : "json",
  );
}

export async function updateEvent(id: string, formDataToSend: FormData) {
  const response = await fetchAPI(
    `events/${id}`,
    "PUT",
    formDataToSend,
    "formdata",
  );
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update event: ${errorText}`);
  }
  return await response.json();
}

export async function deleteEvent(id: string) {
  const res = await fetchAPI(`events/${id}`, "DELETE");
  if (!res.ok) throw new Error("Failed to delete an event!");
}

export async function getMyEvents() {
  const response = await fetchAPI("events/my-events", "GET");

  if (!response.ok) {
    throw new Error("Neuspešno učitavanje događaja");
  }

  const data = await response.json();

  return {
    organized: data.organized || [],
    registered: data.registered || [],
  };
}

export async function getCitiesFilter() {
  return fetchAPI("events/cities", "GET");
}

export async function getWalletBalance(): Promise<number> {
  const res = await fetchAPI("Users/wallet", "GET");
  if (!res.ok) throw new Error("Failed to fetch wallet balance");
  const data = await res.json();
  return data.balance;
}

export async function addFunds(amount: number): Promise<void> {
  const res = await fetchAPI("Users/wallet/add", "POST", { amount });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to add funds: ${res.status} ${text}`);
  }
  // backend vraća plain text -> ne parsiramo JSON ovde
}

export async function withdrawFunds(amount: number): Promise<void> {
  const res = await fetchAPI("Users/wallet/subtract", "POST", { amount });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to withdraw funds: ${res.status} ${text}`);
  }
  // backend vraća plain text -> ne parsiramo JSON ovde
}

type PurchaseItem = {
  ticketTypeId: string;
  eventId: string;
  quantity: number;
};

export async function purchaseTickets(
  items: PurchaseItem[],
): Promise<string[]> {
  const res = await fetchAPI("api/Ticket/purchase", "POST", { items });
  if (!res.ok) throw new Error("Failed to purchase tickets");
  const data = await res.json();
  return data.ticketIds as string[];
}

export async function forgotPassword(email: string) {
  const res = await fetchAPI("users/forgot-password", "POST", { email });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.greska || data.poruka || "Greška pri slanju emaila");
  }
  return res.json();
}

export async function resetPassword(token: string, newPassword: string) {
  const res = await fetchAPI("users/reset-password", "POST", {
    token,
    newPassword,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.greska || data.poruka || "Greška pri resetovanju lozinke");
  }
  return res.json();
}

export async function sendTicketToEmail(ticketIds: string[]) {
  // Prvo dohvati podatke o korisniku
  const user = await getUserData(); // koristi već postojeću funkciju
  const toEmail = user.email;
  if (!toEmail) throw new Error("Email korisnika nije pronađen.");

  const res = await fetchAPI("api/Email/send-ticket", "POST", {
    toEmail,
    ticketIds,
    // subject/body možeš izostaviti ili ostaviti default vrednosti
  });
  if (!res.ok) throw new Error("Slanje karte na email nije uspelo");
}

export async function registerUser(payload: {
  ime: string;
  prezime: string;
  telefon: string;
  adresa: string;
  grad: string;
  drzava: string;
  email: string;
  lozinka: string;
}) {
  const res = await fetchAPI("Users/register", "POST", {
    ime: payload.ime,
    prezime: payload.prezime,
    telefon: payload.telefon,
    adresa: payload.adresa,
    grad: payload.grad,
    drzava: payload.drzava,
    email: payload.email,
    password: payload.lozinka,
    profilna: "/profileImages/defaultUserIcon.svg", // <--- DODAJ OVO
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Registracija nije uspela");
  }
  return res.json();
}

export async function getUserTicketsForEvent(eventId: string) {
  const res = await fetchAPI(`api/Ticket/user-event-tickets?eventId=${eventId}`, "GET");
  if (!res.ok) throw new Error("Greška pri dohvatanju karata");
  return res.json(); // [{ ticketId, ticketTypeName, qrCode }]
}

export async function getTicketTypeNamesByIds(ids: string[]): Promise<Record<string, string>> {
  const res = await fetchAPI("TicketTypes/names-by-ids", "POST", { ticketTypeIds: ids });
  if (!res.ok) throw new Error("Greška pri dohvatanju naziva tipova karata");
  return res.json(); // { [id]: naziv }
}
