import { Loader2, ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";

import { setPosts } from "@/redux/postSlice";

const CreatePost = ({ open, setOpen }) => {
  const fileRef = useRef(null);
  const dispatch = useDispatch();

  const { user } = useSelector((store) => store.auth);
  const { posts } = useSelector((store) => store.post);

  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [preview, setPreview] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(null);
    setCaption("");
    setPreview("");
    setMediaType("");
    setLoading(false);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const fileChangeHandler = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const isImage = selectedFile.type.startsWith("image/");
    const isVideo = selectedFile.type.startsWith("video/");

    if (!isImage && !isVideo) {
      toast.error("Please select image or video file");
      return;
    }

    const maxImageSize = 20 * 1024 * 1024;
    const maxVideoSize = 100 * 1024 * 1024;

    if (isImage && selectedFile.size > maxImageSize) {
      toast.error("Image size must be less than 20MB");
      return;
    }

    if (isVideo && selectedFile.size > maxVideoSize) {
      toast.error("Video size must be less than 100MB");
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(selectedFile);
    setMediaType(isVideo ? "video" : "image");
    setPreview(URL.createObjectURL(selectedFile));
  };

  const createPostHandler = async () => {
    if (!file) {
      toast.error("Please select image or video");
      return;
    }

    const formData = new FormData();
    formData.append("caption", caption);
    formData.append("image", file);

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:8000/api/post/addpost",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(setPosts([res.data.post, ...posts]));
        toast.success(res.data.message);
        resetForm();
        setOpen(false);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Post creation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          resetForm();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-[420px] gap-0 overflow-y-auto rounded-xl p-0">
        <DialogHeader className="border-b border-neutral-200 px-4 py-3 text-center">
          <DialogTitle className="text-base font-semibold text-neutral-950">
            Create new post
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.profilePicture} alt="profile" />
            <AvatarFallback className="text-xs">
              {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-neutral-950">
              {user?.username}
            </h1>
            <p className="truncate text-xs text-neutral-500">
              {user?.bio || "Share your moment"}
            </p>
          </div>
        </div>

        <div className="p-4">
          <Textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            className="min-h-16 resize-none border-none px-0 py-0 text-sm shadow-none outline-none focus-visible:ring-0"
          />

          {preview ? (
            <div className="mt-3 overflow-hidden rounded-lg border border-neutral-200 bg-black">
              {mediaType === "video" ? (
                <video
                  src={preview}
                  controls
                  playsInline
                  className="h-[300px] w-full object-contain"
                />
              ) : (
                <img
                  src={preview}
                  alt="preview"
                  className="h-[300px] w-full object-cover"
                />
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-3 flex h-[260px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-neutral-600 transition hover:bg-neutral-100 sm:h-[300px]"
            >
              <ImagePlus className="mb-3 h-9 w-9" />
              <span className="text-sm font-medium">
                Select photo or video
              </span>
              <span className="mt-1 text-xs text-neutral-400">
                Image up to 20MB, video up to 100MB
              </span>
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={fileChangeHandler}
          />

          {preview && (
            <Button
              type="button"
              variant="outline"
              onClick={() => fileRef.current?.click()}
              className="mt-3 w-full"
            >
              Change file
            </Button>
          )}

          <Button
            type="button"
            onClick={createPostHandler}
            disabled={!preview || loading}
            className="mt-3 w-full bg-sky-500 text-white hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              "Post"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePost;