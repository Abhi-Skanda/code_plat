import { SignIn } from '../../components/SignIn';

const signin = () => {
  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center bg-neutral-950">
      <div className="absolute h-64 w-64 rounded-full bg-indigo-500/17 blur-3xl"></div>
      <SignIn />
    </div>
  );
};

export default signin;
