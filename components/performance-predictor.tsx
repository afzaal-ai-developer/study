"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PredictionResult = {
  predicted_performance: number;
};

type PerformancePredictorProps = {
  studyHours: number;
};

export function PerformancePredictor({ studyHours: initialStudyHours }: PerformancePredictorProps) {
  const [studyHours, setStudyHours] = useState(initialStudyHours.toFixed(2));
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Determine if the input should be disabled
  const isDisabled = initialStudyHours > 0;

  const getPrediction = async (hours: number) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict_performance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          study_hours: hours,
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
    if (initialStudyHours > 0) {
      getPrediction(initialStudyHours);
    }
  }, [initialStudyHours]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Performance Score Predictor</CardTitle>
        <CardDescription>Predicts a score based on study hours.</CardDescription>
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
        </div>

        {isLoading && !result && <p className="mt-6">Loading initial prediction...</p>}

        {result && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold">Predicted Performance Score</h3>
            <p className="text-2xl font-bold text-blue-600">
              {result.predicted_performance.toFixed(2)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              (Score out of 100)
            </p>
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
