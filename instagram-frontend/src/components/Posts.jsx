import { useSelector } from "react-redux";
import Post from "./Post";

const Posts = () => {
  const { posts } = useSelector((store) => store.post);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {posts?.length > 0 ? (
        posts.map((post) => <Post key={post._id} post={post} />)
      ) : (
        <div className="flex min-h-[300px] w-full items-center justify-center">
          <p className="text-sm text-neutral-500">No posts yet.</p>
        </div>
      )}
    </div>
  );
};

export default Posts;