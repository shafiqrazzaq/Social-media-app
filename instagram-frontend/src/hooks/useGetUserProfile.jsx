import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { setUserProfile } from "@/redux/authSlice";

const useGetUserProfile = (userId) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!userId) return;

      try {
        const res = await axios.get(
          `http://localhost:8000/api/user/${userId}/profile`,
          { withCredentials: true }
        );

        if (res.data.success) {
          dispatch(setUserProfile(res.data.user || null));
        }
      } catch (error) {
        console.log(error);
        dispatch(setUserProfile(null));
      }
    };

    fetchUserProfile();
  }, [userId, dispatch]);
};

export default useGetUserProfile;