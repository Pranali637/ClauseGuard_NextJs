
import Navbar from "@/components/dashboard/Navbar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#080D1B]">
     <Navbar />
      <main>{children}</main>
    </div>
  );
}
