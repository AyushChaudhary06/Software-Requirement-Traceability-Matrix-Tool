import crypto from "crypto";

export function createOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(email, otp) {
  return crypto
    .createHash("sha256")
    .update(`${String(email).toLowerCase()}:${otp}:${process.env.JWT_SECRET}`)
    .digest("hex");
}
