import readline from "readline";
import { connectDB } from "./db1.js";
import Product from "./models/Product.js";

// connect to DB
await connectDB();

// readline setup
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// helper function for input
const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

// ================= MAIN MENU =================
async function mainMenu() {
  console.log("\n-----------------------------------");
  console.log(" Inventory");
  console.log("-----------------------------------");
  console.log(" 1. Add Product");
  console.log(" 2. List All Products");
  console.log(" Q. Exit");
  console.log("-----------------------------------");

  const choice = (await ask("Choose: ")).trim().toLowerCase();

  switch (choice) {
    case "1":
      await addProduct();
      break;
    case "2":
      await listAndManage();
      break;
    case "q":
      console.log("Goodbye!");
      rl.close();
      process.exit(0);
    default:
      console.log("Invalid choice.");
  }

  mainMenu(); // loop
}

// to ADD PRODUCT 
async function addProduct() {
  try {
    const name = await ask("Name: ");
    const price = Number(await ask("Price: "));
    const quantity = Number(await ask("Quantity: "));
    const status = await ask("Status (available/out-of-stock/discontinued): ");
    const category = await ask("Category: ");

    const product = await Product.create({
      name,
      price,
      quantity,
      status,
      category,
    });

    console.log("Added:", product);
  } catch (err) {
    console.log("Error adding product:", err.message);
  }
}

//  LIST & MANAGE 
async function listAndManage() {
  const products = await Product.find();

  console.log("\n-----------------------------------");
  console.log(" Inventory: Products");
  console.log("-----------------------------------");

  if (products.length === 0) {
    console.log("No products yet.");
    return;
  }

  products.forEach((p) => {
    console.log(
      `${p._id} | ${p.name} | ${p.price} | ${p.quantity} | ${p.status} | ${p.category}`
    );
  });

  console.log("-----------------------------------");
  console.log(" Do you wish to make changes?");
  console.log(" 1. Yes");
  console.log(" 2. No");
  console.log("-----------------------------------");

  const choice = (await ask("Choose: ")).trim();

  if (choice === "1") {
    await actionMenu();
  }
}

//  ACTION MENU 
async function actionMenu() {
  console.log("\n-----------------------------------");
  console.log(" What do you want to do?");
  console.log(" 1. Edit a product");
  console.log(" 2. Delete a product");
  console.log("-----------------------------------");

  const choice = await ask("Choose: ");

  if (choice === "1") {
    await editProduct();
  } else if (choice === "2") {
    await deleteProduct();
  } else {
    console.log("Invalid choice.");
  }
}

// EDIT PRODUCT 
async function editProduct() {
  try {
    const products = await Product.find();

    products.forEach((p) => {
      console.log(`${p._id} | ${p.name}`);
    });

    const id = await ask("Enter product ID: ");

    const product = await Product.findById(id);

    if (!product) {
      console.log("Product not found.");
      return;
    }

    console.log("\n-----------------------------------");
    console.log(` Editing: ${product.name}`);
    console.log("-----------------------------------");
    console.log(`1. name (current: ${product.name})`);
    console.log(`2. price (current: ${product.price})`);
    console.log(`3. quantity (current: ${product.quantity})`);
    console.log(`4. status (current: ${product.status})`);
    console.log(`5. category (current: ${product.category})`);
    console.log("-----------------------------------");

    const fields = {
      "1": "name",
      "2": "price",
      "3": "quantity",
      "4": "status",
      "5": "category",
    };

    const fieldChoice = await ask("Pick a field: ");
    const fieldName = fields[fieldChoice];

    if (!fieldName) {
      console.log("Invalid choice.");
      return;
    }

    let newValue = await ask(`New ${fieldName}: `);

    if (fieldName === "price" || fieldName === "quantity") {
      newValue = Number(newValue);
    }

    if (fieldName === "status") {
      const allowed = ["available", "out-of-stock", "discontinued"];
      if (!allowed.includes(newValue)) {
        console.log("Invalid status.");
        return;
      }
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: { [fieldName]: newValue } },
      { new: true }
    );

    console.log("Updated:", updated);
  } catch (err) {
    console.log("Invalid ID or error:", err.message);
  }
}

//  DELETE PRODUCT 
async function deleteProduct() {
  try {
    const products = await Product.find();

    products.forEach((p) => {
      console.log(`${p._id} | ${p.name}`);
    });

    const id = await ask("Enter product ID to delete: ");

    const deleted = await Product.findByIdAndDelete(id);

    if (!deleted) {
      console.log("Product not found.");
      return;
    }

    console.log("Deleted:", deleted.name);
  } catch (err) {
    console.log("Invalid ID:", err.message);
  }
}

// start app
mainMenu();