function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name} environment variable. See .env.example for required configuration.`,
    );
  }
  return value;
}

function buildUsers() {
  return [
    {
      id: "u1",
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      password: requiredEnv("ADMIN_PASSWORD"),
      name: process.env.ADMIN_NAME || "Admin User",
      role: "admin",
    },
    {
      id: "u2",
      email: process.env.USER_EMAIL || "user@example.com",
      password: requiredEnv("USER_PASSWORD"),
      name: process.env.USER_NAME || "Demo User",
      role: "user",
    },
  ];
}

export function getUsers() {
  return buildUsers();
}

export function findUserByCredentials(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const candidatePassword = String(password || "");
  return (
    getUsers().find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail &&
        user.password === candidatePassword,
    ) || null
  );
}

export function getPublicUser(user) {
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export function findUserById(id) {
  return getUsers().find((user) => user.id === id) || null;
}
