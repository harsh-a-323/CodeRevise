import AddProblem from "@/components/AddProblem";
import ProblemList from "@/components/ProblemList";
import Calendar from "@/components/Calendar";
import TopNav from "@/components/TopNav";

interface HomeProps { searchParams: Promise<{ date?: string, limit?: string }>; }

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const selectedDate = params.date || new Date().toISOString().split('T')[0];
  const limit = params.limit ? parseInt(params.limit) : 4; // default limit 4

  return (
    <main className="min-h-screen bg-black text-white p-6 md:p-12 font-sans">
      <div className="max-w-7xl mx-auto">

        {/* Top Section */}
        <div className="flex items-center gap-4 mb-20">
          <div className="flex-1">
            <AddProblem />
          </div>
          <div className="flex-shrink-0">
            <TopNav />
          </div>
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
            <ProblemList selectedDate={selectedDate} limit={limit} />
          </div>
        </div>

      </div>
    </main>
  );
}