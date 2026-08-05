import "dotenv/config";
import { connectDB } from "./config/db.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[BudgetBees] Server running on port ${PORT} (${process.env.NODE_ENV})`);
  });
})();
// Trigger restart
