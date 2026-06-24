import { Camera, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { setAuthUser, setUserProfile } from "@/redux/authSlice";
import { readFileAsDataURL } from "@/lib/utils";

const EditProfile = () => {
  const imageRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((store) => store.auth);

  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(user?.profilePicture || "");
  const [input, setInput] = useState({
    profilePhoto: null,
    bio: user?.bio || "",
    gender: user?.gender || "",
  });

  const fileChangeHandler = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    try {
      setInput({ ...input, profilePhoto: file });
      const dataUrl = await readFileAsDataURL(file);
      setPreview(dataUrl);
    } catch (error) {
      toast.error(error.message || "Image preview failed");
    }
  };

  const selectChangeHandler = (value) => {
    setInput({ ...input, gender: value });
  };

  const editProfileHandler = async () => {
    const formData = new FormData();

    formData.append("bio", input.bio);
    formData.append("gender", input.gender);

    if (input.profilePhoto) {
      formData.append("profilePhoto", input.profilePhoto);
    }

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:8000/api/user/profile/edit",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        const updatedUserData = {
          ...user,
          bio: res.data.user?.bio,
          profilePicture: res.data.user?.profilePicture,
          gender: res.data.user?.gender,
        };

        dispatch(setAuthUser(updatedUserData));
        dispatch(setUserProfile(updatedUserData));

        toast.success(res.data.message);
        navigate(`/profile/${user?._id}`);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="mx-auto w-full max-w-[700px] px-4 py-8">
        <h1 className="mb-8 text-2xl font-semibold text-neutral-950">
          Edit profile
        </h1>

        <div className="rounded-2xl bg-neutral-100 px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar className="h-14 w-14">
                <AvatarImage
                  src={preview}
                  alt={user?.username}
                  className="object-cover"
                />
                <AvatarFallback className="text-sm">
                  {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-neutral-950">
                  {user?.username}
                </h2>
                <p className="truncate text-sm text-neutral-500">
                  {input.bio || "Bio here..."}
                </p>
              </div>
            </div>

            <input
              ref={imageRef}
              onChange={fileChangeHandler}
              type="file"
              accept="image/*"
              className="hidden"
            />

            <Button
              type="button"
              onClick={() => imageRef.current?.click()}
              className="h-8 shrink-0 bg-sky-500 px-4 text-sm font-semibold text-white hover:bg-sky-600"
            >
              <Camera className="mr-2 h-4 w-4" />
              Change photo
            </Button>
          </div>
        </div>

        <div className="mt-8">
          <label className="mb-3 block text-base font-semibold text-neutral-950">
            Bio
          </label>

          <Textarea
            value={input.bio}
            onChange={(e) => setInput({ ...input, bio: e.target.value })}
            name="bio"
            maxLength={150}
            placeholder="Write your bio..."
            className="min-h-28 resize-none rounded-xl border-neutral-300 text-sm focus-visible:ring-0"
          />

          <p className="mt-2 text-right text-xs text-neutral-500">
            {input.bio.length}/150
          </p>
        </div>

        <div className="mt-6">
          <label className="mb-3 block text-base font-semibold text-neutral-950">
            Gender
          </label>

          <Select value={input.gender} onValueChange={selectChangeHandler}>
            <SelectTrigger className="h-10 w-full rounded-xl border-neutral-300 bg-white text-sm focus:ring-0">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>

            <SelectContent className="rounded-xl border border-neutral-200 bg-white">
              <SelectGroup>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-8 flex justify-end">
          <Button
            type="button"
            onClick={editProfileHandler}
            disabled={loading}
            className="h-9 bg-sky-500 px-8 text-sm font-semibold text-white hover:bg-sky-600"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </section>
    </div>
  );
};

export default EditProfile;