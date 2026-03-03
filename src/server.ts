import express from "express";
import { env } from "./config/env";
import { routes } from "./routes";
import { errorHandling } from "./middlewares/error-handling";

const app = express();
app.use(express.json());
app.use(routes);
app.use(errorHandling);

app.listen(env.PORT, () =>
  console.log(`Server is running on port ${env.PORT}`),
);
