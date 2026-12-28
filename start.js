import { api } from "./api.js";
import { front } from "./front.js";
import { config } from "./src/server/config.js";
const backend = await api();
backend.listen(config.API_PORT, config.API_HOST);
const web = front().listen(config.PORT, config.HOST, () =>
  console.log("Pixel Vallée http://" + config.HOST + ":" + config.PORT),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    web.close();
    backend.close();
  });
