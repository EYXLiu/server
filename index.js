const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.use("/femme", require("./endpoints/femme"));

app.listen(PORT, () => {
    console.log(`Running on port ${PORT}`);
});