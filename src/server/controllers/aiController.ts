import type { FastifyReply, FastifyRequest } from "fastify";
import { generateResponse } from "../services/index.js";
import db from "../../../infra/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

process.loadEnvFile(".env.development");
const JWT_SECRET = process.env.JWT_SECRET;

type ChatBody = {
  prompt: string;
};

type UserBody = {
  email: string;
  password: string;
};

const aiPost = async (
  request: FastifyRequest<{ Body: ChatBody }>,
  reply: FastifyReply,
) => {
  try {
    const { prompt } = request.body;
    if (!prompt) {
      return reply.status(400).send({ error: "Prompt is required" });
    }
    const response = await generateResponse(prompt);
    reply.send({ response });
  } catch (error: any) {
    console.error("Erro no catch do aiPost: ", error.message);
    reply.status(500).send({
      error: "Error communicating with Gemini API",
      details: error.message,
    });
  }
};

const register = async (
  request: FastifyRequest<{ Body: UserBody }>,
  reply: FastifyReply,
) => {
  const { email, password } = request.body;
  if (!email || !password) {
    return reply.status(400).send({ error: "Email and password required" });
  }

  try {

    const hashpassword = await bcrypt.hash(password, 10);
    const query =
      "INSERT INTO users (user_id, password, learning_profile) VALUES ($1, $2, $3)";
    const values = [
      email,
      hashpassword,
      JSON.stringify({ previousQuery: [], strengths: {}, weaknesses: {} }),
    ];
    const token = jwt.sign({ userId: email }, JWT_SECRET, { expiresIn: "7d" });
    await db.query({text: query, values});
    reply.send({ token });
  } catch (error: any) {
    console.error("Registration error: ", error);
    reply.status(500).send({ error: "Failed to register user" });
  }
};

const login = async (
  request: FastifyRequest<{ Body: UserBody }>,
  reply: FastifyReply,
) => {
  const { email, password } = request.body;
  if (!email || !password) {
    return reply.status(400).send({ error: "Email and password required" });
  }

  try {
    const query2 = "SELECT * FROM users WHERE userId = $1;"
    const result = await db.query({text: query2, values: email});
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return reply.status(400).send({ error: "Invalid email or password" });
    }
    const token = jwt.sign({ userId: email }, JWT_SECRET, { expiresIn: "7d" });
    reply.send({token})
  } catch (error: any) { 
    console.error("Login error: ", error);
    reply.status(500).send({error: "Failed to authenticate user"})
  }
};

export default {
  aiPost,
  register,
  login,
};
