import Feed from "./Feed";
import RightSidebar from "./RightSidebar";
import useGetAllPost from "@/hooks/useGetAllPost";
import useGetSuggestedUsers from "@/hooks/useGetSuggestedUsers";

const Home = () => {
  useGetAllPost();
  useGetSuggestedUsers();

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex w-full max-w-[1050px] justify-center gap-8 px-4">
        <section className="w-full max-w-[630px]">
          <Feed />
        </section>

        <aside className="hidden w-[320px] shrink-0 pt-8 lg:block">
          <RightSidebar />
        </aside>
      </div>
    </div>
  );
};

export default Home;