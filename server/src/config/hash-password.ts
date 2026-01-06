import bcrypt from "bcrypt";

export default async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(12);
  const hashedPass = await bcrypt.hash(password, salt);
  return hashedPass;
}
