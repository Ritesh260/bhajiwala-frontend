import SignupForm from "./sections/SignupForm";


export default function SignupPage({ initialPhone = "", redirectPath = "" }) {


  return (

    <main className="min-h-screen bg-[#F8FAF5] pt-[calc(env(safe-area-inset-top)+1.5rem)] md:pt-40 lg:pt-28 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] md:pb-20">


      <div className="max-w-7xl mx-auto w-full px-4 md:px-5">


        <div className="flex w-full justify-center">


          <SignupForm initialPhone={initialPhone} redirectPath={redirectPath} />


        </div>


      </div>


    </main>

  );

}
