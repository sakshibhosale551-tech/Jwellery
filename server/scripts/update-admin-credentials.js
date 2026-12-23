import { stdin, stdout } from "node:process";
import mongoose from "mongoose";
import { assertRuntimeConfig } from "../config.js";
import { connectDatabase } from "../db.js";
import { AdminUser } from "../models/AdminUser.js";

const currentEmail = "wattamwar@gmail.com";
const newEmail = "soulshine@gmail.com";

async function readHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal.");
  }
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();
  try {
    return await new Promise((resolve, reject) => {
      let value = "";
      const onData = (chunk) => {
        const character = chunk.toString("utf8");
        if (character === "\u0003") {
          stdin.off("data", onData);
          reject(new Error("Cancelled."));
        } else if (character === "\r" || character === "\n") {
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
        } else if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      };
      stdin.on("data", onData);
    });
  } finally {
    stdin.setRawMode(false);
  }
}

let updated = false;
try {
  const password = await readHidden("New password (minimum 12 characters): ");
  const confirmation = await readHidden("Confirm new password: ");
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");
  if (password !== confirmation) throw new Error("Passwords do not match.");

  assertRuntimeConfig();
  await connectDatabase();
  const admin = await AdminUser.findOne({ email: currentEmail });
  if (!admin || admin.role !== "admin") throw new Error("The existing admin account was not found.");
  if (await AdminUser.exists({ email: newEmail })) {
    throw new Error("The new email is already assigned; no account was changed.");
  }

  const originalRole = admin.role;
  const originalStatus = admin.isActive;
  admin.email = newEmail;
  await admin.setPassword(password);
  if (!(await admin.verifyPassword(password))) throw new Error("The password hash check failed.");
  await admin.save();

  const savedAdmin = await AdminUser.findOne({ email: newEmail }).select("+passwordHash");
  if (!savedAdmin || savedAdmin.role !== originalRole || savedAdmin.isActive !== originalStatus || !(await savedAdmin.verifyPassword(password))) {
    throw new Error("Post-update verification failed.");
  }
  updated = true;
  console.log("Existing admin credentials updated and verified successfully.");
} catch (error) {
  console.error(updated ? "Credentials were updated, but final verification failed." : "Credentials were not confirmed as updated.");
  if (error instanceof Error && ["Run this command in an interactive terminal.", "Password must be at least 12 characters.", "Passwords do not match.", "The existing admin account was not found.", "The new email is already assigned; no account was changed."].includes(error.message)) {
    console.error(error.message);
  }
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
