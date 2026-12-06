import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AttendanceDashboard } from "@/components/attendance/AttendanceDashboard";
import {
  DEMO_STUDENT_PROFILE,
  getDemoAttendanceRecords,
} from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const collegeToken = cookieStore.get("college_token")?.value;
  const isDemoCookie = cookieStore.get("college_demo")?.value === "1";

  if (!collegeToken && !isDemoCookie) {
    redirect("/login");
  }

  if (isDemoCookie && !collegeToken) {
    return (
      <AttendanceDashboard
        initialDemoMode={true}
        initialProfile={DEMO_STUDENT_PROFILE}
        initialRecords={getDemoAttendanceRecords()}
      />
    );
  }

  return <AttendanceDashboard initialDemoMode={false} />;
}
