export const saveSession = (key, value) => {
  sessionStorage.setItem(key, JSON.stringify(value));
};

export const loadSession = (key, defaultValue = null) => {
  const data = sessionStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

export const clearSession = (key) => {
  sessionStorage.removeItem(key);
};
