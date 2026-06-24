import { Bookmark, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Badge } from "./ui/badge";
import CommentDialog from "./CommentDialog";

import { setPosts, setSelectedPost } from "@/redux/postSlice";

const getId = (value) => value?._id || value;

const Post = ({ post }) => {
  const dispatch = useDispatch();

  const { user } = useSelector((store) => store.auth);
  const { posts } = useSelector((store) => store.post);

  const likes = post?.likes || post?.like || [];
  const initialComments = post?.comments || [];

  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [liked, setLiked] = useState(
    likes.some((id) => getId(id) === user?._id)
  );
  const [postLike, setPostLike] = useState(likes.length);
  const [comments, setComments] = useState(initialComments);

  useEffect(() => {
    const latestLikes = post?.likes || post?.like || [];
    const latestComments = post?.comments || [];

    setLiked(latestLikes.some((id) => getId(id) === user?._id));
    setPostLike(latestLikes.length);
    setComments(latestComments);
  }, [post, user?._id]);

  const changeEventHandler = (e) => {
    setText(e.target.value);
  };

  const openCommentDialog = () => {
    dispatch(setSelectedPost({ ...post, comments }));
    setOpen(true);
  };

  const likeOrDislikeHandler = async () => {
    try {
      const action = liked ? "dislike" : "like";

      const res = await axios.get(
        `http://localhost:8000/api/post/${post._id}/${action}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        const updatedLiked = !liked;
        const updatedLikes = updatedLiked
          ? [...likes, user._id]
          : likes.filter((id) => getId(id) !== user._id);

        setLiked(updatedLiked);
        setPostLike(updatedLikes.length);

        const updatedPostData = posts.map((p) =>
          p._id === post._id
            ? {
                ...p,
                likes: updatedLikes,
                like: updatedLikes,
              }
            : p
        );

        dispatch(setPosts(updatedPostData));
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  const commentHandler = async () => {
    if (!text.trim()) return;

    try {
      const res = await axios.post(
        `http://localhost:8000/api/post/${post._id}/comment`,
        { text: text.trim() },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        const updatedComments = [...comments, res.data.comment];

        setComments(updatedComments);
        setText("");

        const updatedPostData = posts.map((p) =>
          p._id === post._id ? { ...p, comments: updatedComments } : p
        );

        dispatch(setPosts(updatedPostData));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Comment failed");
    }
  };

  const deletePostHandler = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:8000/api/post/delete/${post._id}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        const updatedPostData = posts.filter((item) => item._id !== post._id);

        dispatch(setPosts(updatedPostData));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    }
  };

  const bookmarkHandler = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8000/api/post/${post._id}/bookmark`,
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Bookmark failed");
    }
  };

  return (
    <article className="w-full border-b border-neutral-200 bg-white pb-4">
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={post?.author?.profilePicture} />
            <AvatarFallback className="text-xs">
              {post?.author?.username?.slice(0, 2)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>

          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-neutral-950">
              {post?.author?.username}
            </h1>

            {user?._id === post?.author?._id && (
              <Badge
                variant="secondary"
                className="h-5 rounded-full px-2 text-[11px]"
              >
                Author
              </Badge>
            )}
          </div>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-full"
            >
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DialogTrigger>

          <DialogContent
            showCloseButton={false}
            className="max-w-sm gap-0 overflow-hidden rounded-xl p-0"
          >
            <DialogTitle className="sr-only">Post options</DialogTitle>

            {post?.author?._id !== user?._id && (
              <button
                type="button"
                className="border-b border-neutral-200 px-4 py-3 text-center text-sm font-semibold text-red-500 hover:bg-neutral-50"
              >
                Unfollow
              </button>
            )}

            <button
              type="button"
              className="border-b border-neutral-200 px-4 py-3 text-center text-sm hover:bg-neutral-50"
            >
              Add to favorites
            </button>

            {user?._id === post?.author?._id && (
              <button
                type="button"
                onClick={deletePostHandler}
                className="border-b border-neutral-200 px-4 py-3 text-center text-sm font-semibold text-red-500 hover:bg-neutral-50"
              >
                Delete
              </button>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-hidden border border-neutral-200 bg-neutral-100">
        {post?.mediaType === "video" ? (
          <video
            src={post?.image}
            controls
            playsInline
            preload="metadata"
            className="aspect-square w-full bg-black object-contain"
          />
        ) : (
          <img
            src={post?.image}
            alt="post"
            className="aspect-square w-full object-cover"
          />
        )}
      </div>

      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-4">
          {liked ? (
            <FaHeart
              onClick={likeOrDislikeHandler}
              size={24}
              className="cursor-pointer text-red-500"
            />
          ) : (
            <FaRegHeart
              onClick={likeOrDislikeHandler}
              size={24}
              className="cursor-pointer text-neutral-950 hover:text-neutral-500"
            />
          )}

          <MessageCircle
            onClick={openCommentDialog}
            className="h-6 w-6 cursor-pointer text-neutral-950 hover:text-neutral-500"
          />

          <Send className="h-6 w-6 cursor-pointer text-neutral-950 hover:text-neutral-500" />
        </div>

        <Bookmark
          onClick={bookmarkHandler}
          className="h-6 w-6 cursor-pointer text-neutral-950 hover:text-neutral-500"
        />
      </div>

      <span className="block text-sm font-semibold text-neutral-950">
        {postLike} {postLike === 1 ? "like" : "likes"}
      </span>

      {post?.caption && (
        <p className="mt-2 text-sm text-neutral-950">
          <span className="mr-2 font-semibold">{post?.author?.username}</span>
          {post.caption}
        </p>
      )}

      {comments.length > 0 && (
        <button
          type="button"
          onClick={openCommentDialog}
          className="mt-2 block text-sm text-neutral-500 hover:text-neutral-700"
        >
          View all {comments.length} comments
        </button>
      )}

      <CommentDialog open={open} setOpen={setOpen} />

      <div className="mt-3 flex items-center gap-3">
        <input
          type="text"
          placeholder="Add a comment..."
          value={text}
          onChange={changeEventHandler}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              commentHandler();
            }
          }}
          className="w-full border-none bg-transparent text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
        />

        {text.trim() && (
          <button
            type="button"
            onClick={commentHandler}
            className="text-sm font-semibold text-sky-500 hover:text-sky-700"
          >
            Post
          </button>
        )}
      </div>
    </article>
  );
};

export default Post;