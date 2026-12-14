import Fastify from "fastify";
import { userRoutes } from "./routes/index.js";
import db from "../../infra/db.js";



const fastify = Fastify({ logger: true });

const PORT = 3000;
fastify.register(userRoutes);

const start = async () => {
  try {
    await fastify.listen({ port: PORT });
    console.log(`Servidor rodando em: http://localhost:${PORT}`);
  } catch (error: any) {
    console.error("Erro no catch do fastify: ", error.message);
    process.exit(1);
  }
};

start();
db.initializeDb();
