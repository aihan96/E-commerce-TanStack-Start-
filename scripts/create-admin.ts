import { stdin, stdout } from "node:process";
import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import AdminModel from "~/server/models/admin.model";
import { hashPassword } from "~/server/utils/passwordHash";
import { validateLogin } from "~/server/validations/loginValidations";
import { mongoose } from "~/database/database";

class AdminCreationError extends Error {}

const promptForPassword = (prompt: string) =>
  new Promise<string>((resolve, reject) => {
    if (!stdin.isTTY || !stdin.setRawMode) {
      reject(
        new AdminCreationError("Run this command in an interactive terminal."),
      );
      return;
    }

    emitKeypressEvents(stdin);
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();

    let password = "";
    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.off("keypress", onKeypress);
    };
    const onKeypress = (
      character: string,
      key: { ctrl?: boolean; name?: string },
    ) => {
      if (key.ctrl && (key.name === "c" || key.name === "d")) {
        cleanup();
        stdout.write("\n");
        reject(new AdminCreationError("Admin creation cancelled."));
        return;
      }

      if (key.name === "return" || key.name === "enter") {
        cleanup();
        stdout.write("\n");
        resolve(password);
        return;
      }

      if (key.name === "backspace") {
        password = Array.from(password).slice(0, -1).join("");
        return;
      }

      if (character && !key.ctrl) password += character;
    };

    stdin.on("keypress", onKeypress);
  });

async function createAdmin() {
  if (!stdin.isTTY)
    throw new AdminCreationError("Run this command in an interactive terminal.");

  const prompts = createInterface({
    input: stdin,
    output: stdout,
  });

  let name: string;
  let email: string;
  try {
    name = (await prompts.question("Admin name: ")).trim();
    email = (await prompts.question("Admin email: ")).trim().toLowerCase();
  } finally {
    prompts.close();
  }

  if (!name) throw new AdminCreationError("Admin name is required.");
  if (!process.env.MONGODB_URL)
    throw new AdminCreationError("MONGODB_URL is missing from .env.");
  if (!process.env.SESSIONS_SECRET)
    throw new AdminCreationError("SESSIONS_SECRET is missing from .env.");

  const password = await promptForPassword("Password (hidden): ");
  const confirmPassword = await promptForPassword("Confirm password (hidden): ");
  if (password !== confirmPassword)
    throw new AdminCreationError("Passwords do not match.");

  if (validateLogin({ email, password }).error) {
    throw new AdminCreationError(
      "Enter a valid email and a password between 8 and 30 characters.",
    );
  }

  let isConnected = false;
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    isConnected = true;

    if (await AdminModel.exists({ email })) {
      throw new AdminCreationError(
        "An admin account with that email already exists.",
      );
    }

    await AdminModel.create({
      name,
      email,
      password: await hashPassword(password),
      isAdmin: true,
    });

    stdout.write("Admin account created successfully.\n");
  } finally {
    if (isConnected) await mongoose.disconnect();
  }
}

createAdmin().catch((error: unknown) => {
  if (error instanceof AdminCreationError) {
    console.error(error.message);
  } else {
    console.error(
      "Admin creation failed. Check database connectivity and configuration.",
    );
  }
  process.exitCode = 1;
});
