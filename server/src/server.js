import { app } from "./app.js";

const PORT = 5300;

app.listen(PORT, () => {
    console.log(`Listening on PORT: ${PORT}`);
})