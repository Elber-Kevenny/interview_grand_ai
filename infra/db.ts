import { Client } from "pg";

process.loadEnvFile(".env.development");

const query = async (queryObject: any) => {
  let client;

  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (e) {
    console.error(e);
    throw e;
  } finally {
    await client?.end();
  }
};

export const getNewClient = async () => {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  });

  await client.connect();
  return client;

};

const initializeDb = async () => {
   await query(`
      CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      user_id TEXT UNIQUE,
      password TEXT NOT NULL,
      learning_profile TEXT DEFAULT 'This user has no learning profile yet.',
      feedback TEXT DEFAULT 'This user has no feedback'
      )
    `);
  console.log("User table initialized");
}



export default {
  query,
  getNewClient,
  initializeDb
}
