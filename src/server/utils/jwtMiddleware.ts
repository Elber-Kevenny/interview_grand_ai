import type { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";

process.loadEnvFile(".env.development");
const JWT_SECRET = process.env.JWT_SECRET!!;

export const verifyJWT = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return reply.status(401).send({ error: "Missing authentications token" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
      return reply.status(401).send({ error: "Missing authentications token" });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    request.user = decoded;
  } catch (error: any) {
    return reply.status(401).send({ error: "invalid or expired token" });
  }
};
