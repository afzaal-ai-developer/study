"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PredictionResult = {
  prediction: "Pass" | "Fail";
  confidence: {
    Pass: number;
    Fail: number;
  };
};

type PassFailPredictorProps = {
  studyHours: number;
  avgScore: number;
  quizzesTaken: number;
};

export function PassFailPredictor({
  studyHours: initialStudyHours,
  avgScore: initialAvgScore,
  quizzesTaken: initialQuizzesTaken,
}: PassFailPredictorProps) {
  const [studyHours, setStudyHours] = useState(initialStudyHours.toFixed(2));
  const [avgScore, setAvgScore] = useState(initialAvgScore.toFixed(2));
  const [quizzesTaken, setQuizzesTaken] = useState(initialQuizzesTaken.toString());
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Determine if the inputs should be disabled
  const isDisabled = initialStudyHours > 0 || initialAvgScore > 0 || initialQuizzesTaken > 0;

  const getPrediction = async (hours: number, score: number, quizzes: number) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict_pass_fail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          study_hours: hours,
          avg_previous_score: score,
          quizzes_taken: quizzes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An error occurred during prediction.");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (initialStudyHours > 0 || initialAvgScore > 0 || initialQuizzesTaken > 0) {
      getPrediction(initialStudyHours, initialAvgScore, initialQuizzesTaken);
    }
  }, [initialStudyHours, initialAvgScore, initialQuizzesTaken]);


  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Pass/Fail Predictor</CardTitle>
        <CardDescription>Predicts pass/fail outcome based on student metrics.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="study-hours">Study Hours</Label>
            <Input
              id="study-hours"
              type="number"
              value={studyHours}
              onChange={(e) => setStudyHours(e.target.value)}
              placeholder="e.g., 5.5"
              required
              disabled={isDisabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avg-score">Average Previous Score</Label>
            <Input
              id="avg-score"
              type="number"
              value={avgScore}
              onChange={(e) => setAvgScore(e.target.value)}
              placeholder="e.g., 75"
              required
              disabled={isDisabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quizzes-taken">Quizzes Taken</Label>
            <Input
              id="quizzes-taken"
              type="number"
              value={quizzesTaken}
              onChange={(e) => setQuizzesTaken(e.target.value)}
              placeholder="e.g., 6"
              required
              disabled={isDisabled}
            />
          </div>
        </div>

        {isLoading && !result && <p className="mt-6">Loading initial prediction...</p>}

        {result && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold">Prediction Result</h3>
            <p
              className={`text-2xl font-bold ${
                result.prediction === "Pass"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {result.prediction}
            </p>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>
                Confidence (Pass):{" "}
                {(result.confidence.Pass * 100).toFixed(2)}%
              </p>
              <p>
                Confidence (Fail):{" "}
                {(result.confidence.Fail * 100).toFixed(2)}%
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 text-red-600">
            <h3 className="text-lg font-semibold">Error</h3>
            <p>{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
