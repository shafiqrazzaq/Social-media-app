import express from "express";

import {
  addComment,
  addNewPost,
  bookmarkPost,
  deletePost,
  dislikeComment,
  dislikePost,
  getAllPost,
  getCommentsOfPost,
  getUserPost,
  likeComment,
  likePost,
  replyComment,
} from "../controllers/postController.js";

import isAuthenticated from "../middleware/isAuthenticated.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.post("/addpost", isAuthenticated, upload.single("image"), addNewPost);

router.get("/all", isAuthenticated, getAllPost);

router.get("/userpost/all", isAuthenticated, getUserPost);

router.get("/:id/like", isAuthenticated, likePost);

router.get("/:id/dislike", isAuthenticated, dislikePost);

router.post("/:id/comment", isAuthenticated, addComment);

router.get("/:id/comment/all", isAuthenticated, getCommentsOfPost);

router.get("/comment/:commentId/like", isAuthenticated, likeComment);

router.get("/comment/:commentId/dislike", isAuthenticated, dislikeComment);

router.post("/comment/:commentId/reply", isAuthenticated, replyComment);

router.delete("/delete/:id", isAuthenticated, deletePost);

router.get("/:id/bookmark", isAuthenticated, bookmarkPost);

export default router;