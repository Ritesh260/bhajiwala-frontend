import LoginForm from "./sections/LoginForm";
import Benefits from "./sections/Benefits";


export default function LoginPage({ redirectPath = "" }) {


  return (

    <main className="min-h-screen bg-[#F8FAF5] pt-[calc(env(safe-area-inset-top)+1.5rem)] md:pt-40 lg:pt-28 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] md:pb-20">


      <div className="max-w-7xl mx-auto w-full px-4 md:px-5">


        <div className="grid lg:grid-cols-2 gap-12 items-center">



          {/* Left */}

          <div className="hidden lg:block">


            <Benefits />


          </div>





          {/* Right */}

          <div className="flex w-full min-w-0 justify-center">


            <LoginForm redirectPath={redirectPath} />


          </div>



        </div>



      </div>


    </main>

  );

}
