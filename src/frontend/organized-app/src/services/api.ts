const mainUrl = "http://localhost:5081";
type methodType = "GET" | "POST";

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

export function getMessages(username: string) {
  return fetchAPI("getMessages", "POST", { currentUser: username });
}

export function getFilteredEvents({
  city,
  searchValue,
  categories,
  date,
  pageNumber = 1,
  pageSize = 3,
}: {
  city?: string;
  searchValue?: string;
  categories?: string[];
  date?: Date;
  pageNumber?: number;
  pageSize?: number;
}) {
  const params = new URLSearchParams();

  if (city) params.append("city", city);
  if (searchValue) params.append("searchValue", searchValue);
  if (categories?.length) params.append("categories", categories.join(",")); // 🔧 promenjeno
  if (date) params.append("date", date.toISOString());
  if (pageNumber !== undefined)
    params.append("pageNumber", pageNumber.toString());
  if (pageSize !== undefined) params.append("pageSize", pageSize.toString());

  return fetchAPI(`events/filter?${params.toString()}`, "GET");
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
