import { AtSign, Bookmark, Grid3X3, Heart, MessageCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";

import useGetUserProfile from "@/hooks/useGetUserProfile";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

import { setAuthUser, setUserProfile } from "@/redux/authSlice";

const getId = (value) => value?._id || value;

const Profile = () => {
  const { id: userId } = useParams();
  const dispatch = useDispatch();

  useGetUserProfile(userId);

  const { user, userProfile } = useSelector((store) => store.auth);

  const [activeTab, setActiveTab] = useState("posts");
  const [followLoading, setFollowLoading] = useState(false);

  const isLoggedInUserProfile = user?._id === userProfile?._id;

  const isFollowing = useMemo(() => {
    return userProfile?.followers?.some((follower) => getId(follower) === user?._id);
  }, [userProfile?.followers, user?._id]);

  const postsCount = userProfile?.posts?.length || 0;
  const followersCount = userProfile?.followers?.length || 0;
  const followingCount = userProfile?.following?.length || 0;

  const displayedPosts =
    activeTab === "posts" ? userProfile?.posts || [] : userProfile?.bookmarks || [];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const followOrUnfollowHandler = async () => {
    if (!userProfile?._id || followLoading) return;

    try {
      setFollowLoading(true);

      const res = await axios.post(
        `http://localhost:8000/api/user/followorunfollow/${userProfile._id}`,
        {},
        { withCredentials: true }
      );

      if (res.data.success) {
        const updatedProfileFollowers = isFollowing
          ? userProfile.followers.filter((follower) => getId(follower) !== user?._id)
          : [...(userProfile.followers || []), user?._id];

        const updatedUserFollowing = isFollowing
          ? user.following.filter((following) => getId(following) !== userProfile._id)
          : [...(user.following || []), userProfile._id];

        dispatch(
          setUserProfile({
            ...userProfile,
            followers: updatedProfileFollowers,
          })
        );

        dispatch(
          setAuthUser({
            ...user,
            following: updatedUserFollowing,
          })
        );

        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed");
    } finally {
      setFollowLoading(false);
    }
  };

  if (!userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-neutral-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto w-full max-w-[935px] px-4 py-8">
        <header className="flex flex-col gap-8 border-b border-neutral-200 pb-10 sm:flex-row sm:items-start">
          <div className="flex justify-center sm:w-[290px]">
            <Avatar className="h-[92px] w-[92px] sm:h-[150px] sm:w-[150px]">
              <AvatarImage
                src={userProfile?.profilePicture}
                alt={userProfile?.username}
                className="object-cover"
              />
              <AvatarFallback className="text-2xl">
                {userProfile?.username?.slice(0, 2)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </div>

          <section className="min-w-0 flex-1">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <h1 className="truncate text-xl font-normal text-neutral-950">
                {userProfile?.username}
              </h1>

              {isLoggedInUserProfile ? (
                <div className="flex flex-wrap gap-2">
                  <Link to="/account/edit">
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-8 bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                    >
                      Edit profile
                    </Button>
                  </Link>

                  <Button
                    type="button"
                    variant="secondary"
                    className="h-8 bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                  >
                    View archive
                  </Button>
                </div>
              ) : isFollowing ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={followLoading}
                    onClick={followOrUnfollowHandler}
                    variant="secondary"
                    className="h-8 bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                  >
                    {followLoading ? "Please wait" : "Following"}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    className="h-8 bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                  >
                    Message
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  disabled={followLoading}
                  onClick={followOrUnfollowHandler}
                  className="h-8 bg-sky-500 px-6 text-sm font-semibold text-white hover:bg-sky-600"
                >
                  {followLoading ? "Please wait" : "Follow"}
                </Button>
              )}
            </div>

            <div className="mt-6 flex gap-8 text-sm text-neutral-950 sm:text-base">
              <p>
                <span className="font-semibold">{postsCount}</span> posts
              </p>

              <p>
                <span className="font-semibold">{followersCount}</span> followers
              </p>

              <p>
                <span className="font-semibold">{followingCount}</span> following
              </p>
            </div>

            <div className="mt-5 space-y-2 text-sm text-neutral-950">
              <p className="font-semibold">{userProfile?.username}</p>

              <p className="max-w-md whitespace-pre-line">
                {userProfile?.bio || "Bio here..."}
              </p>

              <Badge
                variant="secondary"
                className="inline-flex gap-1 rounded-full bg-neutral-100 text-neutral-700"
              >
                <AtSign className="h-3 w-3" />
                {userProfile?.username}
              </Badge>
            </div>
          </section>
        </header>

        <div className="flex justify-center gap-14 border-b border-neutral-200 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          <button
            type="button"
            onClick={() => handleTabChange("posts")}
            className={`flex items-center gap-2 border-t py-4 ${
              activeTab === "posts"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent"
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
            Posts
          </button>

          {isLoggedInUserProfile && (
            <button
              type="button"
              onClick={() => handleTabChange("saved")}
              className={`flex items-center gap-2 border-t py-4 ${
                activeTab === "saved"
                  ? "border-neutral-950 text-neutral-950"
                  : "border-transparent"
              }`}
            >
              <Bookmark className="h-4 w-4" />
              Saved
            </button>
          )}
        </div>

        {displayedPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1 pt-1 sm:gap-7 sm:pt-7">
            {displayedPosts.map((post) => (
              <div
                key={post?._id}
                className="group relative aspect-square cursor-pointer overflow-hidden bg-neutral-100"
              >
              {post?.mediaType === "video" ? (
  <video
    src={post?.image}
    muted
    playsInline
    preload="metadata"
    className="h-full w-full object-cover"
  />
) : (
  <img
    src={post?.image}
    alt="post"
    className="h-full w-full object-cover"
  />
)}

                <div className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white group-hover:flex">
                  <div className="flex items-center gap-6 text-sm font-semibold">
                    <div className="flex items-center gap-2">
                      <Heart className="h-5 w-5 fill-white" />
                      <span>{post?.likes?.length || post?.like?.length || 0}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5 fill-white" />
                      <span>{post?.comments?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-neutral-950">
              {activeTab === "posts" ? (
                <Grid3X3 className="h-8 w-8" />
              ) : (
                <Bookmark className="h-8 w-8" />
              )}
            </div>

            <h2 className="text-2xl font-bold text-neutral-950">
              {activeTab === "posts" ? "No Posts Yet" : "No Saved Posts"}
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              {activeTab === "posts"
                ? "When posts are shared, they will appear here."
                : "Posts you save will appear here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;