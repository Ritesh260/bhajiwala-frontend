import LoginPage from "@/views/login/LoginPage";


export const metadata = {
  title: "Login | BhajiWala",
  description:
    "Login to your BhajiWala account and order fresh vegetables.",
};


export default async function Page({ searchParams }) {
  const params = await searchParams;
  return <LoginPage redirectPath={params?.redirect || ""} />;
}
