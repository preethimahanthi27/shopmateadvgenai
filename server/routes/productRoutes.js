const express = require("express");
const multer = require("multer");
const router = express.Router();

const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    generateDescription,
    generateDetailsFromImage,
    semanticSearch,
} = require("../controllers/productController");

const authenticateUser = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorization");

// ---------------- Public Routes ----------------

// Semantic Search
router.get("/search/semantic", semanticSearch);

// Get all products (Public)
router.get("/", getProducts);

// Get single product (Public)
router.get("/:id", getProductById);

// ---------------- Admin Routes ----------------

// Create Product
router.post(
    "/",
    authenticateUser,
    authorizeRoles("admin"),
    createProduct
);

// Update Product
router.put(
    "/:id",
    authenticateUser,
    authorizeRoles("admin"),
    updateProduct
);

// Delete Product
router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("admin"),
    deleteProduct
);

// ---------------- AI Routes ----------------

// Generate Description
router.post("/generate-description", generateDescription);

// Upload Middleware
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
});

// Generate Details from Image
router.post(
    "/generate-details-from-image",
    upload.single("image"),
    generateDetailsFromImage
);

module.exports = router;