import { Transaction } from "./transaction.js";
import { Storage } from "./storage.js";

const test = new Transaction("income", 1000, "McDonalds", "Food", "2024-06-01");

const storage = new Storage();
storage.save([test]);
console.log(storage.load());
