const express = require("express");
const env = require("dotenv");
const cors = require("cors");
env.config();
const DbConnection = require("./src/config/db.config.js");



const app = express();
const port = process.env.Port;
const endPoint = require("./src/routes/EndPoints.js");
const Origin_Url = process.env.Origin_Url


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(
  cors({
    origin: Origin_Url,
    credentials: true,
  })
);

app.get("/", async (req, res) => {
  res.send(Origin_Url);
})
app.use("/api", endPoint);





const startServer = async () => {
  await DbConnection();

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
  })
};

startServer();










