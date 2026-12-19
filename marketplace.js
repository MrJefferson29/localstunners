import { Router } from "express";
import cookieParser from "cookie-parser";
import { v2 as cloudinary } from "cloudinary";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import multer from "multer";
import { productCategories, quantityUnits } from "./product-categories.js";

const router = Router();
const cookieName = "marketplace_session";
const sessionDuration = 7 * 24 * 60 * 60 * 1000;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
let mongoConnection;

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true },
}, { timestamps: true, versionKey: false });

const productSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "MarketplaceUser", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, enum: productCategories, index: true },
  price: { type: Number, required: true, min: 0, max: 1_000_000 },
  quantity: { type: Number, required: true, min: 0, max: 1_000_000 },
  quantityUnit: { type: String, required: true, enum: quantityUnits },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  images: [{
    publicId: { type: String, required: true },
    url: { type: String, required: true },
  }],
}, { timestamps: true, versionKey: false });

const User = mongoose.models.MarketplaceUser
  || mongoose.model("MarketplaceUser", userSchema);
const Product = mongoose.models.MarketplaceProduct
  || mongoose.model("MarketplaceProduct", productSchema);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireEnvironment(...names) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new HttpError(503, `Marketplace service is not configured. Set: ${missing.join(", ")}.`);
  }
  if (names.includes("JWT_SECRET") && process.env.JWT_SECRET.length < 32) {
    throw new HttpError(503, "Marketplace service is not configured. JWT_SECRET must be at least 32 characters.");
  }
}

async function connectMongo() {
  requireEnvironment("MONGODB_URI");
  if (mongoose.connection.readyState === 1) return;
  if (!mongoConnection) {
    mongoConnection = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    }).catch((error) => {
      mongoConnection = undefined;
      throw error;
    });
  }
  await mongoConnection;
}

function getCloudinary() {
  requireEnvironment("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET");
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

function publicProduct(product) {
  return {
    id: String(product._id),
    name: product.name,
    category: product.category || "Other",
    price: product.price,
    quantity: product.quantity,
    quantityUnit: product.quantityUnit || "lb",
    description: product.description,
    images: (product.images || []).map(({ publicId, url }) => ({ publicId, url })),
    updatedAt: product.updatedAt,
  };
}

function parseProductFields(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const quantityUnit = typeof body.quantityUnit === "string" ? body.quantityUnit : "";
  const price = Number(body.price);
  const quantity = Number(body.quantity);

  if (!name || name.length > 120) throw new HttpError(400, "Name must be between 1 and 120 characters.");
  if (!productCategories.includes(category)) throw new HttpError(400, "Choose a valid product category.");
  if (!quantityUnits.includes(quantityUnit)) throw new HttpError(400, "Choose grams or pounds for the quantity unit.");
  if (
    !Number.isFinite(price)
    || price < 0
    || price > 1_000_000
    || Math.abs(price * 100 - Math.round(price * 100)) > 1e-8
  ) {
    throw new HttpError(400, "Price must be a valid amount between £0 and £1,000,000.");
  }
  if (
    !Number.isFinite(quantity)
    || quantity < 0
    || quantity > 1_000_000
    || Math.abs(quantity * 100 - Math.round(quantity * 100)) > 1e-8
  ) {
    throw new HttpError(400, "Quantity must be a valid amount between 0 and 1,000,000, with up to two decimal places.");
  }
  if (!description || description.length > 5000) {
    throw new HttpError(400, "Description must be between 1 and 5,000 characters.");
  }

  return { name, category, description, price, quantity, quantityUnit };
}

export async function listPublicProducts({ limit = 8, search = "", category = "" } = {}) {
  await connectMongo();
  const query = { category: { $in: productCategories } };
  if (category) {
    if (!productCategories.includes(category)) throw new HttpError(400, "Choose a valid product category.");
    query.category = category;
  }
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ];
  }
  const products = await Product.find(query).sort({ updatedAt: -1 }).limit(limit).lean();
  return products.map(publicProduct);
}

export async function getPublicProduct(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectMongo();
  const product = await Product.findById(id).lean();
  if (!product || !productCategories.includes(product.category)) return null;
  return publicProduct(product);
}

export async function listIndexableProducts() {
  await connectMongo();
  const products = await Product.find({ category: { $in: productCategories } })
    .sort({ updatedAt: -1 })
    .limit(50_000)
    .lean();
  return products.map(publicProduct);
}

function parseKeptImageIds(value) {
  if (value === undefined) return [];
  let imageIds;
  try {
    imageIds = JSON.parse(value);
  } catch {
    throw new HttpError(400, "Image selection is invalid.");
  }
  if (!Array.isArray(imageIds) || imageIds.some((id) => typeof id !== "string")) {
    throw new HttpError(400, "Image selection is invalid.");
  }
  if (new Set(imageIds).size !== imageIds.length) throw new HttpError(400, "Duplicate images are not allowed.");
  return imageIds;
}

function uploadImage(file) {
  const cloud = getCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloud.uploader.upload_stream({
      folder: "localstunners-marketplace",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 1800, height: 1800, crop: "limit" }],
    }, (error, result) => {
      if (error) reject(new HttpError(502, "An image could not be uploaded. Please try again."));
      else if (!result?.public_id || !result.secure_url) reject(new HttpError(502, "Image upload did not complete."));
      else resolve({ publicId: result.public_id, url: result.secure_url });
    });
    stream.end(file.buffer);
  });
}

async function removeCloudImages(images) {
  if (!images.length) return;
  const cloud = getCloudinary();
  const results = await Promise.all(images.map(({ publicId }) =>
    cloud.uploader.destroy(publicId, { resource_type: "image" })));
  if (results.some((result) => !["ok", "not found"].includes(result.result))) {
    throw new HttpError(502, "One or more images could not be removed from image storage.");
  }
}

function setSessionCookie(response, userId) {
  requireEnvironment("JWT_SECRET");
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: "7d" });
  response.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionDuration,
  });
}

async function requireUser(request, _response, next) {
  try {
    requireEnvironment("JWT_SECRET");
    const token = request.cookies[cookieName];
    if (!token) throw new HttpError(401, "Please sign in to continue.");
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new HttpError(401, "Your session has expired. Please sign in again.");
    }
    await connectMongo();
    const user = await User.findById(payload.sub).select("_id email").lean();
    if (!user) throw new HttpError(401, "Your session has expired. Please sign in again.");
    request.marketplaceUser = user;
    next();
  } catch (error) {
    next(error);
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 4, fileSize: 5 * 1024 * 1024 },
  fileFilter(_request, file, callback) {
    if (!allowedImageTypes.has(file.mimetype)) {
      callback(new HttpError(400, "Images must be JPEG, PNG, or WebP files."));
      return;
    }
    callback(null, true);
  },
});

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait a few minutes and try again." },
});

router.use(cookieParser());
router.use((request, _response, next) => {
  const origin = request.get("origin");
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && origin) {
    try {
      if (new URL(origin).host !== request.get("host")) {
        next(new HttpError(403, "Cross-origin requests are not allowed."));
        return;
      }
    } catch {
      next(new HttpError(403, "Request origin is invalid."));
      return;
    }
  }
  next();
});

router.get("/config", (_request, response) => {
  response.json({ contactEmail: process.env.MARKETPLACE_CONTACT_EMAIL || "" });
});

router.post("/auth/register", authRateLimit, async (request, response) => {
  await connectMongo();
  requireEnvironment("JWT_SECRET");
  const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body.password === "string" ? request.body.password : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  if (password.length < 10 || Buffer.byteLength(password, "utf8") > 72) {
    throw new HttpError(400, "Password must be between 10 and 72 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ email, passwordHash });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, "An account with that email already exists.");
    throw error;
  }
  setSessionCookie(response, user._id);
  response.status(201).json({ user: { id: String(user._id), email: user.email } });
});

router.post("/auth/login", authRateLimit, async (request, response) => {
  await connectMongo();
  requireEnvironment("JWT_SECRET");
  const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body.password === "string" ? request.body.password : "";
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Email or password is incorrect.");
  }
  setSessionCookie(response, user._id);
  response.json({ user: { id: String(user._id), email: user.email } });
});

router.post("/auth/logout", (_request, response) => {
  response.clearCookie(cookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
  response.status(204).end();
});

router.get("/auth/me", requireUser, (request, response) => {
  response.json({ user: { id: String(request.marketplaceUser._id), email: request.marketplaceUser.email } });
});

router.get("/products", async (request, response) => {
  const search = typeof request.query.search === "string" ? request.query.search.trim().slice(0, 100) : "";
  const requestedCategory = typeof request.query.category === "string" ? request.query.category : "";
  const requestedLimit = Number.parseInt(request.query.limit ?? "60", 10);
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 60) {
    throw new HttpError(400, "Product limit must be between 1 and 60.");
  }
  const products = await listPublicProducts({ limit: requestedLimit, search, category: requestedCategory });
  response.set("Cache-Control", "no-store").json({ products });
});

router.get("/products/mine", requireUser, async (request, response) => {
  await connectMongo();
  const products = await Product.find({
    owner: request.marketplaceUser._id,
    category: { $in: productCategories },
  }).sort({ updatedAt: -1 }).lean();
  response.set("Cache-Control", "no-store").json({ products: products.map(publicProduct) });
});

router.post("/products", requireUser, upload.array("images", 4), async (request, response) => {
  await connectMongo();
  const fields = parseProductFields(request.body);
  const files = request.files || [];
  const storedImages = [];
  try {
    for (const file of files) storedImages.push(await uploadImage(file));
    const product = await Product.create({
      ...fields,
      owner: request.marketplaceUser._id,
      images: storedImages,
    });
    response.status(201).json({ product: publicProduct(product) });
  } catch (error) {
    await removeCloudImages(storedImages).catch((cleanupError) => {
      console.error("Could not clean up uploaded marketplace images:", cleanupError.message);
    });
    throw error;
  }
});

router.get("/products/:id", async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new HttpError(404, "Product not found.");
  await connectMongo();
  const product = await Product.findById(request.params.id).lean();
  if (!product || !productCategories.includes(product.category)) throw new HttpError(404, "Product not found.");
  response.set("Cache-Control", "no-store").json({ product: publicProduct(product) });
});

router.put("/products/:id", requireUser, upload.array("images", 4), async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new HttpError(404, "Product not found.");
  await connectMongo();
  const product = await Product.findOne({
    _id: request.params.id,
    owner: request.marketplaceUser._id,
  });
  if (!product) throw new HttpError(404, "Product not found.");

  const fields = parseProductFields(request.body);
  const keepIds = parseKeptImageIds(request.body.keepImageIds);
  const originalImages = [...product.images];
  const existingById = new Map(product.images.map((image) => [image.publicId, image]));
  if (keepIds.some((id) => !existingById.has(id))) {
    throw new HttpError(400, "Image selection contains an unknown image.");
  }
  const keptImages = keepIds.map((id) => existingById.get(id));
  const files = request.files || [];
  if (keptImages.length + files.length > 4) {
    throw new HttpError(400, "A product can have up to four images.");
  }

  const storedImages = [];
  try {
    for (const file of files) storedImages.push(await uploadImage(file));
    product.set({ ...fields, images: [...keptImages, ...storedImages] });
    await product.save();
  } catch (error) {
    await removeCloudImages(storedImages).catch((cleanupError) => {
      console.error("Could not clean up uploaded marketplace images:", cleanupError.message);
    });
    throw error;
  }

  await removeCloudImages(originalImages.filter(({ publicId }) =>
    !keptImages.some((image) => image.publicId === publicId)
      && !storedImages.some((image) => image.publicId === publicId)));
  response.json({ product: publicProduct(product) });
});

router.delete("/products/:id", requireUser, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new HttpError(404, "Product not found.");
  await connectMongo();
  const product = await Product.findOne({
    _id: request.params.id,
    owner: request.marketplaceUser._id,
  });
  if (!product) throw new HttpError(404, "Product not found.");
  await removeCloudImages(product.images);
  await product.deleteOne();
  response.status(204).end();
});

router.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Each image must be 5 MB or smaller."
      : error.code === "LIMIT_FILE_COUNT"
        ? "A product can have up to four images."
        : "Image upload could not be processed.";
    response.status(400).json({ error: message });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message });
    return;
  }
  if (error?.name === "ValidationError") {
    response.status(400).json({ error: "Product details are invalid. Please check the fields and try again." });
    return;
  }
  console.error("Marketplace request failed:", error.message);
  response.status(503).json({ error: "Marketplace service is temporarily unavailable." });
});

export default router;
