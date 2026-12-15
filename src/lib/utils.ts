export const maskEmail = (email: string): string => {
  if (!email || !email.includes("@")) return email;

  const [username, domain] = email.split("@");
  if (username.length <= 2) return email;

  const maskedUsername = username[0] + "*".repeat(username.length - 2) + username[username.length - 1];
  return `${maskedUsername}@${domain}`;
};

export const maskPhone = (phone: string): string => {
  if (!phone) return phone;

  const cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.length < 4) return phone;

  const start = cleaned.substring(0, 3);
  const end = cleaned.substring(cleaned.length - 4);
  const middle = "*".repeat(Math.max(0, cleaned.length - 7));

  return `${start}${middle}${end}`;
};
