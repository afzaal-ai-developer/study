import { Sidebar } from "@/components/sidebar";
import { PassFailPredictor } from "@/components/pass-fail-predictor";
import { AppHeader } from "@/components/app-header";
import { PerformancePredictor } from "@/components/performance-predictor";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import connectDB from "@/lib/mongodb";
import StudySession from "@/models/StudySession";
import TestResult from "@/models/TestResult";
import { startOfWeek, endOfWeek } from 'date-fns';

export default async function AIPredictionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  await connectDB();

  // 1. Fetch study hours for the current week
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 0 }); // Sunday
  const weekEnd = endOfWeek(now, { weekStartsOn: 0 });   // Saturday

  const studySessionsThisWeek = await StudySession.find({
    userId: user.id,
    startTime: { $gte: weekStart, $lte: weekEnd },
  }).lean();

  const studyMinutesThisWeek = studySessionsThisWeek.reduce((sum, session) => sum + session.durationMinutes, 0);
  const studyHoursThisWeek = studyMinutesThisWeek / 60;

  // 2. Fetch average score and quizzes taken (using all-time data for a stable prediction)
  const allTestResults = await TestResult.find({ userId: user.id }).lean();
  
  let avgScore = 0;
  if (allTestResults.length > 0) {
    const totalScore = allTestResults.reduce((sum, result) => sum + result.score, 0);
    avgScore = totalScore / allTestResults.length;
  }

  const quizzesTaken = new Set(allTestResults.map(r => r.testId.toString())).size;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <AppHeader title="AI Predictions" />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Student Performance Predictions</h1>
          <div className="flex flex-wrap gap-6 justify-center">
            <PassFailPredictor
              studyHours={studyHoursThisWeek}
              avgScore={avgScore}
              quizzesTaken={quizzesTaken}
            />
            <PerformancePredictor
              studyHours={studyHoursThisWeek}
            />
          </div>
        </div>
      </main>
    </div>
  );
}