import { config } from "../config/env.js";
import { SignJWT, jwtVerify } from "jose";
import { UnauthorizedException } from "./exceptions.js";

const accessTokenSecret = new TextEncoder().encode(config.ACCESS_JWT_SECRET);
const refreshTokenSecret = new TextEncoder().encode(config.REFRESH_JWT_SECRET);
const emailVerifyTokenSecret = new TextEncoder().encode(config.EMAIL_VERIFY_JWT_SECRET);
const otherTokenSecret = new TextEncoder().encode(config.OTHER_JWT_SECRET);

const alg = "HS256";

const secrets = {
  other: otherTokenSecret,
  refresh: refreshTokenSecret,
  access: accessTokenSecret,
  email_verify: emailVerifyTokenSecret
};

export async function signToken(payload, expiresIn = "1h", type = "access") {
  return new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secrets[type]);
}

export async function verifyToken(token, publicKey) {
  try {
    const { payload } = await jwtVerify(token, publicKey);
    return payload;
  } catch (error) {
    throw new UnauthorizedException("Can't authenticated!");
  }
}
