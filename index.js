const express = require("express");
const jwt = require("jsonwebtoken");
const session = require("express-session");
const app = express();
const PORT = 5000;
app.use(express.json());

app.listen(PORT, () => {
  console.log("Listening server at localhost:" + PORT);
});
