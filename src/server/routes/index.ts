import aiController from "../controllers/aiController.js"



export const userRoutes = async (app: any, _options: any) => {
  app.post("/query", aiController.aiPost);
  app.post("/register", aiController.register);
  app.post("/login", aiController.login)
}