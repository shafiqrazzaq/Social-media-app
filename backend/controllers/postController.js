import sharp from "sharp";

import cloudinary from "../utils/cloudinary.js";
import { Post } from "../models/postModel.js";
import { User } from "../models/userModel.js";
import { Comment } from "../models/commentModel.js";
import { getReceiverSocketId, io } from "../socket/socket.js";
const uploadBufferToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        ...options,
        timeout: 120000,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};

const populateComment = async (commentId) => {
  return await Comment.findById(commentId)
    .populate("author", "username profilePicture")
    .populate("like", "username profilePicture")
    .populate("replies.author", "username profilePicture");
};

const checkPostAuthorForComment = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    return {
      error: {
        status: 404,
        message: "Comment not found",
      },
    };
  }

  const post = await Post.findById(comment.post);

  if (!post) {
    return {
      error: {
        status: 404,
        message: "Post not found",
      },
    };
  }

  if (post.author.toString() !== userId) {
    return {
      error: {
        status: 403,
        message: "Only post author can perform this action",
      },
    };
  }

  return { comment, post };
};

export const addNewPost = async (req, res) => {
  try {
    const { caption } = req.body;
    const media = req.file;
    const authorId = req.id;

    if (!media) {
      return res.status(400).json({
        message: "Image or video is required",
        success: false,
      });
    }

    const isVideo = media.mimetype.startsWith("video/");
    const mediaType = isVideo ? "video" : "image";

    let cloudResponse;

    if (isVideo) {
      cloudResponse = await uploadBufferToCloudinary(media.buffer, {
        folder: "instagram/posts/videos",
        resource_type: "video",
      });
    } else {
      const optimizedImageBuffer = await sharp(media.buffer)
        .resize({ width: 800, height: 800, fit: "inside" })
        .toFormat("jpeg", { quality: 80 })
        .toBuffer();

      cloudResponse = await uploadBufferToCloudinary(optimizedImageBuffer, {
        folder: "instagram/posts/images",
        resource_type: "image",
        format: "jpg",
      });
    }

    const post = await Post.create({
      caption: caption || "",
      image: cloudResponse.secure_url,
      mediaType,
      author: authorId,
    });

    const user = await User.findById(authorId);

    if (user) {
      user.posts.push(post._id);
      await user.save();
    }

    await post.populate({
      path: "author",
      select: "username profilePicture bio",
    });

    return res.status(201).json({
      message: "New post added",
      post,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: error?.message || "Server error",
      success: false,
    });
  }
};

export const getAllPost = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate({ path: "author", select: "username profilePicture bio" })
      .populate({
        path: "comments",
        options: { sort: { createdAt: -1 } },
        populate: [
          { path: "author", select: "username profilePicture" },
          { path: "like", select: "username profilePicture" },
          { path: "replies.author", select: "username profilePicture" },
        ],
      });

    return res.status(200).json({
      posts,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const getUserPost = async (req, res) => {
  try {
    const authorId = req.id;

    const posts = await Post.find({ author: authorId })
      .sort({ createdAt: -1 })
      .populate({ path: "author", select: "username profilePicture bio" })
      .populate({
        path: "comments",
        options: { sort: { createdAt: -1 } },
        populate: [
          { path: "author", select: "username profilePicture" },
          { path: "like", select: "username profilePicture" },
          { path: "replies.author", select: "username profilePicture" },
        ],
      });

    return res.status(200).json({
      posts,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const likePost = async (req, res) => {
  try {
    const userId = req.id;
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    await post.updateOne({ $addToSet: { like: userId } });

    const likedUser = await User.findById(userId).select(
      "username profilePicture"
    );

    const postOwnerId = post.author.toString();

    if (postOwnerId !== userId) {
      const notification = {
        type: "like",
        userId,
        userDetails: likedUser,
        postId,
        message: "Your post was liked",
      };

      const postOwnerSocketId = getReceiverSocketId(postOwnerId);

      if (postOwnerSocketId) {
        io.to(postOwnerSocketId).emit("notification", notification);
      }
    }

    return res.status(200).json({
      message: "Post liked",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const dislikePost = async (req, res) => {
  try {
    const userId = req.id;
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    await post.updateOne({ $pull: { like: userId } });

    const dislikedUser = await User.findById(userId).select(
      "username profilePicture"
    );

    const postOwnerId = post.author.toString();

    if (postOwnerId !== userId) {
      const notification = {
        type: "dislike",
        userId,
        userDetails: dislikedUser,
        postId,
        message: "Your post was disliked",
      };

      const postOwnerSocketId = getReceiverSocketId(postOwnerId);

      if (postOwnerSocketId) {
        io.to(postOwnerSocketId).emit("notification", notification);
      }
    }

    return res.status(200).json({
      message: "Post disliked",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.id;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Text is required",
        success: false,
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    const comment = await Comment.create({
      text: text.trim(),
      author: userId,
      post: postId,
    });

    const populatedComment = await populateComment(comment._id);

    post.comments.push(comment._id);
    await post.save();

    return res.status(201).json({
      message: "Comment added",
      comment: populatedComment,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const getCommentsOfPost = async (req, res) => {
  try {
    const postId = req.params.id;

    const comments = await Comment.find({ post: postId })
      .sort({ createdAt: -1 })
      .populate("author", "username profilePicture")
      .populate("like", "username profilePicture")
      .populate("replies.author", "username profilePicture");

    return res.status(200).json({
      comments,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const likeComment = async (req, res) => {
  try {
    const userId = req.id;
    const commentId = req.params.commentId;

    const { comment, error } = await checkPostAuthorForComment(
      commentId,
      userId
    );

    if (error) {
      return res.status(error.status).json({
        message: error.message,
        success: false,
      });
    }

    await comment.updateOne({
      $addToSet: {
        like: userId,
      },
    });

    const updatedComment = await populateComment(commentId);

    return res.status(200).json({
      message: "Comment liked",
      comment: updatedComment,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const dislikeComment = async (req, res) => {
  try {
    const userId = req.id;
    const commentId = req.params.commentId;

    const { comment, error } = await checkPostAuthorForComment(
      commentId,
      userId
    );

    if (error) {
      return res.status(error.status).json({
        message: error.message,
        success: false,
      });
    }

    await comment.updateOne({
      $pull: {
        like: userId,
      },
    });

    const updatedComment = await populateComment(commentId);

    return res.status(200).json({
      message: "Comment like removed",
      comment: updatedComment,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const replyComment = async (req, res) => {
  try {
    const userId = req.id;
    const commentId = req.params.commentId;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Reply text is required",
        success: false,
      });
    }

    const { comment, error } = await checkPostAuthorForComment(
      commentId,
      userId
    );

    if (error) {
      return res.status(error.status).json({
        message: error.message,
        success: false,
      });
    }

    comment.replies.push({
      text: text.trim(),
      author: userId,
    });

    await comment.save();

    const updatedComment = await populateComment(commentId);

    return res.status(201).json({
      message: "Reply added",
      comment: updatedComment,
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const authorId = req.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    if (post.author.toString() !== authorId) {
      return res.status(403).json({
        message: "Unauthorized",
        success: false,
      });
    }

    await Post.findByIdAndDelete(postId);

    const user = await User.findById(authorId);

    if (user) {
      user.posts = user.posts.filter((id) => id.toString() !== postId);
      await user.save();
    }

    await User.updateMany(
      { bookmarks: postId },
      { $pull: { bookmarks: postId } }
    );

    await Comment.deleteMany({ post: postId });

    return res.status(200).json({
      message: "Post deleted",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const bookmarkPost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const alreadyBookmarked = user.bookmarks.some(
      (id) => id.toString() === postId
    );

    if (alreadyBookmarked) {
      await user.updateOne({ $pull: { bookmarks: postId } });

      return res.status(200).json({
        type: "unsaved",
        message: "Post removed from bookmarks",
        success: true,
      });
    }

    await user.updateOne({ $addToSet: { bookmarks: postId } });

    return res.status(200).json({
      type: "saved",
      message: "Post bookmarked",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};