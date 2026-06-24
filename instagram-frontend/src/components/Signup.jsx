import { Input } from "./ui/input";
import { Button } from "./ui/button";
import axios from "axios";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";

const Signup = () => {
  const navigate = useNavigate();

  const { user } = useSelector((store) => store.auth);

  const [input, setInput] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const signupHandler = async (e) => {
    e.preventDefault();

    if (
      !input.username.trim() ||
      !input.email.trim() ||
      !input.password.trim()
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:8000/api/user/register",
        input,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        toast.success(res.data.message);

        setInput({
          username: "",
          email: "",
          password: "",
        });

        navigate("/login");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[350px]">
        <form
          onSubmit={signupHandler}
          className="border border-neutral-300 bg-white px-10 py-8"
        >
          <div className="mb-6 text-center">
            <h1 className="font-serif text-[42px] font-semibold leading-none tracking-tight text-neutral-950">
              Instagram
            </h1>

            <p className="mt-4 text-sm font-semibold leading-5 text-neutral-500">
              Sign up to see photos and videos from your friends.
            </p>
          </div>

          

          <div className="space-y-2">
            <Input
              type="text"
              name="username"
              value={input.username}
              onChange={changeEventHandler}
              placeholder="Username"
              className="h-10 rounded-sm border-neutral-300 bg-neutral-50 text-sm focus-visible:ring-0"
            />

            <Input
              type="email"
              name="email"
              value={input.email}
              onChange={changeEventHandler}
              placeholder="Email"
              className="h-10 rounded-sm border-neutral-300 bg-neutral-50 text-sm focus-visible:ring-0"
            />

            <Input
              type="password"
              name="password"
              value={input.password}
              onChange={changeEventHandler}
              placeholder="Password"
              className="h-10 rounded-sm border-neutral-300 bg-neutral-50 text-sm focus-visible:ring-0"
            />
          </div>

          <p className="mt-4 text-center text-xs leading-4 text-neutral-500">
            People who use our service may have uploaded your contact
            information to Instagram Clone.
          </p>

          <Button
            type="submit"
            disabled={loading}
            className="mt-4 h-9 w-full rounded-lg bg-sky-500 text-sm font-semibold text-white hover:bg-sky-600"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              "Sign up"
            )}
          </Button>
        </form>

        <div className="mt-3 border border-neutral-300 bg-white px-6 py-5 text-center">
          <p className="text-sm text-neutral-950">
            Have an account?{" "}
            <Link to="/login" className="font-semibold text-sky-500">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;