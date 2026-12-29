import { redirect } from "next/navigation";
import { getSession } from "@/app/actions/auth";
import TrackerApp from "@/components/tracker/TrackerApp";

export default async function Page() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return <TrackerApp />;
}
