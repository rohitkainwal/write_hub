//! this MUST be the first import. every other file reads process.env while it is being
//! imported, so env has to be loaded before app.js is even evaluated
import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./src/config/database.config.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  //~ connect to mongo first, no point in accepting requests we cannot serve
  await connectDB();

  app.listen(PORT, () => {
    console.log(`server is runnig at : ${PORT}`);
  });
};

startServer();
