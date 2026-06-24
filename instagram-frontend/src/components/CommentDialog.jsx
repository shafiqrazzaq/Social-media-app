import { MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import Comment from "./Comment";

import { setPosts, setSelectedPost } from "@/redux/postSlice";

const CommentDialog = ({ open, setOpen }) => {
  const dispatch = useDispatch();

  const { selectedPost, posts } = useSelector((store) => store.post);

  const [text, setText] = useState("");
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (selectedPost) {
      setComments(selectedPost.comments || []);
    }
  }, [selectedPost]);

  const updateCommentsEverywhere = (updatedComments) => {
    const updatedPostData = posts.map((post) =>
      post._id === selectedPost._id
        ? { ...post, comments: updatedComments }
        : post
    );

    dispatch(setPosts(updatedPostData));

    dispatch(
      setSelectedPost({
        ...selectedPost,
        comments: updatedComments,
      })
    );
  };

  const updateSingleCommentHandler = (updatedComment) => {
    const updatedComments = comments.map((comment) =>
      comment._id === updatedComment._id ? updatedComment : comment
    );

    setComments(updatedComments);
    updateCommentsEverywhere(updatedComments);
  };

  const changeEventHandler = (e) => {
    setText(e.target.value);
  };

  const sendMessageHandler = async () => {
    if (!text.trim() || !selectedPost?._id) return;

    try {
      const res = await axios.post(
        `http://localhost:8000/api/post/${selectedPost._id}/comment`,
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
        updateCommentsEverywhere(updatedComments);

        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Comment failed");
    }
  };

  if (!selectedPost) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="h-[90vh] max-w-[900px] gap-0 overflow-hidden rounded-xl p-0">
        <DialogTitle className="sr-only">Post comments</DialogTitle>

        <div className="flex h-full bg-white">
        <div className="hidden w-1/2 bg-black md:block">
  {selectedPost?.mediaType === "video" ? (
    <video
      src={selectedPost?.image}
      controls
      playsInline
      preload="metadata"
      className="h-full w-full object-contain"
    />
  ) : (
    <img
      src={selectedPost?.image}
      alt="post"
      className="h-full w-full object-contain"
    />
  )}
</div>

          <div className="flex w-full flex-col md:w-1/2">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
              <Link
                to={`/profile/${selectedPost?.author?._id}`}
                className="flex items-center gap-3"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={selectedPost?.author?.profilePicture} />
                  <AvatarFallback className="text-xs">
                    {selectedPost?.author?.username
                      ?.slice(0, 2)
                      ?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <span className="text-sm font-semibold text-neutral-950">
                  {selectedPost?.author?.username}
                </span>
              </Link>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full p-2 hover:bg-neutral-100"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </DialogTrigger>

                <DialogContent
                  showCloseButton={false}
                  className="max-w-sm gap-0 overflow-hidden rounded-xl p-0"
                >
                  <DialogTitle className="sr-only">Comment options</DialogTitle>

                  <button
                    type="button"
                    className="border-b border-neutral-200 px-4 py-3 text-center text-sm font-semibold text-red-500 hover:bg-neutral-50"
                  >
                    Unfollow
                  </button>

                  <button
                    type="button"
                    className="px-4 py-3 text-center text-sm hover:bg-neutral-50"
                  >
                    Add to favorites
                  </button>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3">
              {selectedPost?.caption && (
                <div className="mb-4 flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={selectedPost?.author?.profilePicture} />
                    <AvatarFallback className="text-xs">
                      {selectedPost?.author?.username
                        ?.slice(0, 2)
                        ?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>

                  <p className="text-sm text-neutral-950">
                    <span className="mr-2 font-semibold">
                      {selectedPost?.author?.username}
                    </span>
                    {selectedPost.caption}
                  </p>
                </div>
              )}

              {comments.length > 0 ? (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <Comment
                      key={comment._id}
                      comment={comment}
                      postAuthorId={selectedPost?.author?._id}
                      onCommentUpdate={updateSingleCommentHandler}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="text-sm text-neutral-500">No comments yet.</p>
                </div>
              )}
            </div>

            <div className="border-t border-neutral-200 px-4 py-3">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={text}
                  onChange={changeEventHandler}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      sendMessageHandler();
                    }
                  }}
                  placeholder="Add a comment..."
                  className="w-full border-none bg-transparent text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                />

                <button
                  type="button"
                  disabled={!text.trim()}
                  onClick={sendMessageHandler}
                  className="text-sm font-semibold text-sky-500 disabled:cursor-not-allowed disabled:text-sky-200"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CommentDialog;