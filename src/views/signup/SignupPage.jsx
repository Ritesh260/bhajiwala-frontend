import SignupForm from "./sections/SignupForm";


export default function SignupPage({ initialPhone = "", redirectPath = "" }) {


  return (

    <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-28 pb-20">


      <div className="max-w-7xl mx-auto px-5">


        <div className="flex justify-center">


          <SignupForm initialPhone={initialPhone} redirectPath={redirectPath} />


        </div>


      </div>


    </main>

  );

}
