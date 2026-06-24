import { Outlet } from "react-router-dom";
import LeftSidebar from "./LeftSidebar";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <LeftSidebar />

      <main className="min-h-screen md:ml-[244px]">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;