import Posts from "./Posts";

const Feed = () => {
  return (
    <div className="mx-auto flex w-full max-w-[470px] flex-col items-center pb-10 pt-6">
      <Posts />
    </div>
  );
};

export default Feed;