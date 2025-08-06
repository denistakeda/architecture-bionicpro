import express from "express";
import cors from "cors";
import jwksClient from "jwks-rsa";
import jwt from "jsonwebtoken";

const KEYCLOAK_PUBLIC_KEY_URL =
  "http://keycloak:8080/realms/reports-realm/protocol/openid-connect/certs";

const app = express();

app.use(cors());

const client = jwksClient({
  jwksUri: KEYCLOAK_PUBLIC_KEY_URL
});

function parseJwtHeader(token) {
  return JSON.parse(Buffer.from(token.split(".")[0], "base64").toString());
}

const checkRole = async (req, res, next) => {
  const token = req.headers.authorization.substring(7);

  const kid = parseJwtHeader(token)?.kid;

  const key = await client.getSigningKey(kid);
  const publicKey = key.getPublicKey();

  const verifiedToken = jwt.verify(token, publicKey);

  if (!verifiedToken) {
    res.status(401);
    return;
  }

  const roles = verifiedToken.realm_access?.roles || [];

  if (!roles.includes("prothetic_user")) {
    console.error(`user does not have privelegy "prothetic_user"`);
    res.status(403);
    res.json({ error: "not sufficient privilegies" });
    return;
  }

  next();
};

app.get("/reports", checkRole, (_req, res) => {
  res.json({
    someData: "someData",
    date: new Date().toISOString()
  });
});

app.listen(8000);
