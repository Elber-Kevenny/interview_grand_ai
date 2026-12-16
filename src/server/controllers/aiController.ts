import type { FastifyReply, FastifyRequest } from "fastify";
import { generateResponseWithSummary } from "../services/index.js";
import db from "../../../infra/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

process.loadEnvFile(".env.development");
const JWT_SECRET = process.env.JWT_SECRET!!;

type User = {
  user_id: string;
  password: string;
};
type ChatBody = {
  prompt: string;
  user: User;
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
    const { user_id } = request.user;

    const query =
      "SELECT learning_profile, feedback FROM users WHERE user_id = $1;";
    const result = await db.query({ text: query, values: [user_id] });

    const learningProfile =
      result?.learning_profile ||
      "This user has no recorded learning profile yet";
    const feedbackProfile = result?.feedback || "no feedback";

    const { answer, updatedProfileSummary, feedback } =
      await generateResponseWithSummary(
        prompt,
        learningProfile,
        feedbackProfile,
      );

    await db.query({
      text: `UPDATE users
      SET learning_profile = $1,
          feedback = $2
      WHERE user_id = $3;
      `,
      values: [updatedProfileSummary, feedback, user_id],
    });

    if (!prompt) {
      return reply.status(400).send({ error: "Prompt is required" });
    }
    reply.send({ answer, updatedProfileSummary, feedback });
  } catch (error: any) {
    console.error("Error in the aiPost catch block: ", error.message);
    reply.status(500).send({
      error: "Error processing Query",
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
      "INSERT INTO users (user_id, password, learning_profile) VALUES ($1, $2, $3);";
    const values = [
      email,
      hashpassword,
      JSON.stringify({ previousQuery: [], strengths: {}, weaknesses: {} }),
    ];
    const token = jwt.sign({ user_id: email }, JWT_SECRET, { expiresIn: "7d" });
    await db.query({ text: query, values });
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
    const values = [email];
    const query2 = "SELECT * FROM users WHERE user_id = $1;";
    const result = await db.query({ text: query2, values });
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return reply.status(400).send({ error: "Invalid email or password" });
    }
    const token = jwt.sign({ user_id: email }, JWT_SECRET, { expiresIn: "7d" });
    reply.send({ token });
  } catch (error: any) {
    console.error("Login error: ", error);
    reply.status(500).send({ error: "Failed to authenticate user" });
  }
};

export default {
  aiPost,
  register,
  login,
};
