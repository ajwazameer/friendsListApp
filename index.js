const express = require("express");
const jwt = require("jsonwebtoken");
const session = require("express-session");
const router = require("./router/friends.js");
const app = express();
const PORT = 5000;
app.use(express.json());

app.use(
  session({ secret: "fingerprint", resave: true, saveUninitialized: true }),
);

let users = [];
const doesExist = (username) => {
  return users.some((user) => {
    return user.username === username;
  });
};
const authenticatedUser = (username, password) => {
  return users.some((user) => {
    return user.username === username && user.password === password;
  });
};

app.use("/friends", function auth(req, res, next) {
  if (req.session.authorization) {
    let token = req.session.authorization.accessToken;
    jwt.verify(token, "access", (err, user) => {
      if (!err) {
        req.user = user;
        next();
      } else {
        return res.status(403).json({ message: "User not authenticated" });
      }
    });
  } else {
    return res.status(403).json({ message: "User not logged in" });
  }
});
app.use("/friends", router);
app.post("/login", (req, res) => {
  console.log(users);
  const user = req.body.user;
  if (user.username || user.password) {
    if (authenticatedUser(user.username, user.password)) {
      const accessToken = jwt.sign({ user: user.username }, "access", {
        expiresIn: 60,
      });
      req.session.authorization = {
        accessToken,
      };
      return res.status(200).json({ message: "User successfully logged in" });
    } else {
      return res.status(208).json({ message: "Incorrect username/password." });
    }
  } else {
    return res.status(404).json({ message: "Unable to login user." });
  }
});
app.post("/register", (req, res) => {
  const user = req.body.user;
  if (user.username || user.password) {
    if (!doesExist(user.username)) {
      users.push({ username: user.username, password: user.password });
      return res
        .status(200)
        .json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "Username already registerd" });
    }
  } else {
    return res.status(404).json({ message: "Unable to register user." });
  }
});
app.listen(PORT, () => {
  console.log("Listening server at localhost:" + PORT);
});
