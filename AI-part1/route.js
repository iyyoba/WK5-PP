const express = require("express");
const router = express.Router();
const { generateHealthText } = require("../controllers/healthController");

router.post("/generate-text3", generateHealthText);

module.exports = router;
