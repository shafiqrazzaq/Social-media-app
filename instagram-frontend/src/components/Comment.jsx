import { useState } from "react";
import { Link } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const getId = (value) => value?._id || value;

const Comment = ({ comment, postAuthorId, onCommentUpdate }) => {
  const { user } = useSelector((store) => store.auth);

  const [replyText, setReplyText] = useState("");
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [loading, setLoading] = useState(false);

  const isPostAuthor = user?._id === getId(postAuthorId);
  const commentLikes = comment?.like || [];
  const authorLikedComment = commentLikes.some(
    (item) => getId(item) === user?._id
  );

  const commentLikeHandler = async () => {
    if (!isPostAuthor || !comment?._id) return;

    try {
      setLoading(true);

      const action = authorLikedComment ? "dislike" : "like";

      const res = await axios.get(
        `http://localhost:8000/api/post/comment/${comment._id}/${action}`,
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        onCommentUpdate(res.data.comment);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Comment like failed");
    } finally {
      setLoading(false);
    }
  };

  const replyHandler = async () => {
    if (!isPostAuthor || !replyText.trim() || !comment?._id) return;

    try {
      setLoading(true);

      const res = await axios.post(
        `http://localhost:8000/api/post/comment/${comment._id}/reply`,
        {
          text: replyText.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        onCommentUpdate(res.data.comment);
        setReplyText("");
        setShowReplyInput(false);
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Reply failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        <Link to={`/profile/${comment?.author?._id}`}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment?.author?.profilePicture} />
            <AvatarFallback className="text-xs">
              {comment?.author?.username?.slice(0, 2)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm leading-5 text-neutral-950">
            <Link
              to={`/profile/${comment?.author?._id}`}
              className="mr-2 font-semibold hover:text-neutral-500"
            >
              {comment?.author?.username}
            </Link>

            {comment?.text}
          </p>

          <div className="mt-1 flex items-center gap-3 text-xs text-neutral-500">
            {commentLikes.length > 0 && (
              <span>
                {commentLikes.length} {commentLikes.length === 1 ? "like" : "likes"}
              </span>
            )}

            {isPostAuthor && (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={commentLikeHandler}
                  className="font-semibold hover:text-neutral-800 disabled:cursor-not-allowed"
                >
                  {authorLikedComment ? "Unlike" : "Like"}
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setShowReplyInput((prev) => !prev)}
                  className="font-semibold hover:text-neutral-800 disabled:cursor-not-allowed"
                >
                  Reply
                </button>
              </>
            )}
          </div>

          {comment?.replies?.length > 0 && (
            <div className="mt-3 space-y-3 border-l border-neutral-200 pl-3">
              {comment.replies.map((reply) => (
                <div
                  key={reply?._id?.toString?.() || `${reply?.author?._id}-${reply?.createdAt}`}
                  className="flex items-start gap-2"
                >
                  <Link to={`/profile/${reply?.author?._id}`}>
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={reply?.author?.profilePicture} />
                      <AvatarFallback className="text-[10px]">
                        {reply?.author?.username?.slice(0, 2)?.toUpperCase() ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Link>

                  <p className="break-words text-sm leading-5 text-neutral-950">
                    <Link
                      to={`/profile/${reply?.author?._id}`}
                      className="mr-2 font-semibold hover:text-neutral-500"
                    >
                      {reply?.author?.username}
                    </Link>

                    {reply?.text}
                  </p>
                </div>
              ))}
            </div>
          )}

          {showReplyInput && isPostAuthor && (
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    replyHandler();
                  }
                }}
                placeholder={`Reply to ${comment?.author?.username}...`}
                className="w-full rounded-full border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-400"
              />

              <button
                type="button"
                disabled={!replyText.trim() || loading}
                onClick={replyHandler}
                className="text-xs font-semibold text-sky-500 disabled:cursor-not-allowed disabled:text-sky-200"
              >
                Post
              </button>
            </div>
          )}
        </div>

        {isPostAuthor && (
          <button
            type="button"
            disabled={loading}
            onClick={commentLikeHandler}
            className="mt-1 disabled:cursor-not-allowed"
          >
            {authorLikedComment ? (
              <FaHeart className="h-3.5 w-3.5 text-red-500" />
            ) : (
              <FaRegHeart className="h-3.5 w-3.5 text-neutral-500 hover:text-neutral-800" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Comment;