import AddProblem from "@/components/AddProblem";
import ProblemList from "@/components/ProblemList";
import Calendar from "@/components/Calendar";

interface HomeProps { searchParams: Promise<{ date?: string }>; }

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const selectedDate = params.date || new Date().toISOString().split('T')[0];

  return (
    <main className="min-h-screen bg-black text-white p-8 md:p-24 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Minimal Add Bar - Floating at top or centered? Let's keep it top for now but minimal */}
        <div className="mb-20">
          <AddProblem />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Calendar is now clean and subtle */}
          <div className="lg:col-span-6 xl:col-span-5">
             <div className="sticky top-10">
               <Calendar selectedDate={selectedDate} />
             </div>
          </div>

          {/* List is dominant */}
          <div className="lg:col-span-6 xl:col-span-7">
            <ProblemList selectedDate={selectedDate} />
          </div>
        </div>

      </div>
    </main>
  );
}