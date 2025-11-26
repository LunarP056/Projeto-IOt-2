export const cadastrar = async (nome, email, telefone, senha) => {
  const resp = await fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, email, telefone, senha }),
    credentials: "include",
  });
  return resp.json();
};

export const login = async (email, senha) => {
  const resp = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
    credentials: "include",
  });
  return resp.json();
};

export const logout = async () => {
  const resp = await fetch("/logout", {
    method: "POST",
    credentials: "include",
  });
  return resp.json();
};
