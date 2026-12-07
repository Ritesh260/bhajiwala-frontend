import SignupPage from "@/views/signup/SignupPage";


export const metadata = {
  title: "Create Account | BhajiWala",
  description:
    "Create your BhajiWala account and order fresh vegetables.",
};


export default async function Page({ searchParams }) {
  const params = await searchParams;
  return <SignupPage initialPhone={params?.phone || ""} redirectPath={params?.redirect || ""} />;
}
