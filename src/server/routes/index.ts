import aiController from "../controllers/aiController.js";
import { verifyJWT } from "../utils/jwtMiddleware.js";

export const userRoutes = async (app: any, _options: any) => {
  app.post("/query", { preHandler: verifyJWT }, aiController.aiPost);
  app.post("/register", aiController.register);
  app.post("/login", aiController.login);
};
