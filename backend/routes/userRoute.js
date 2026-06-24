import express from "express";

import {
  editProfile,
  followOrunfollow,
  getProfile,
  getSuggestedUsers,
  login,
  logout,
  register,
} from "../controllers/userController.js";

import isAuthenticated from "../middleware/isAuthenticated.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);

router.get("/suggested", isAuthenticated, getSuggestedUsers);
router.get("/:id/profile", isAuthenticated, getProfile);
router.post(
  "/profile/edit",
  isAuthenticated,
  upload.single("profilePhoto"),
  editProfile
);
router.post("/followorunfollow/:id", isAuthenticated, followOrunfollow);

export default router;