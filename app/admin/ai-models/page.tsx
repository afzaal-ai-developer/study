"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { TrainPassFailModel } from "@/components/admin/train-pass-fail-model"

export default function AIModePage() {
  const { toast } = useToast()
  const [isTraining, setIsTraining] = useState(false)
  const [trainingStatus, setTrainingStatus] = useState<{message: string, mse: number, r2_score: number, intercept: number, coef: number[]} | null>(null)
  const [trainingError, setTrainingError] = useState<string | null>(null)

  const handleTrainModel = async () => {
    setTrainingStatus(null)
    setTrainingError(null)
    setIsTraining(true)

    try {
      const response = await fetch("http://localhost:5000/train_performance_model", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // No body needed as data is loaded from CSV on the server
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to train model.")
      }

      const result = await response.json()
      setTrainingStatus(result)
      toast({
        title: "Model Trained",
        description: "Performance prediction model trained successfully!",
      })
    } catch (error: any) {
      console.error("Training error:", error)
      setTrainingError(error.message || "An unexpected error occurred during training.")
      toast({
        title: "Training Failed",
        description: error.message || "Please check the console for details.",
        variant: "destructive",
      })
    } finally {
      setIsTraining(false)
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Models</h2>
          <p className="text-muted-foreground">
            Manage and monitor the AI models integrated into the platform.
          </p>
        </div>
      </div>
      <Separator />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Quiz Generation Model
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Gemini 2.5 Flash</div>
            <p className="text-xs text-muted-foreground">
              Used for generating multiple-choice questions from topic content.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              AI Tutor Chat Model
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Gemini 2.5 Flash</div>
            <p className="text-xs text-muted-foreground">
              Powers the interactive AI tutor for student queries and explanations.
            </p>
          </CardContent>
        </Card>

        {/* New Card for Performance Prediction Model */}
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Performance Prediction Model</CardTitle>
            <CardDescription>
              Trains a Linear Regression model using `data.csv`. Click 'Train Model' to refresh the model and view its performance metrics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleTrainModel} disabled={isTraining}>
              {isTraining && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Train Model
            </Button>
            {trainingStatus && (
              <div className="space-y-2">
                <p className="text-sm text-green-600 flex items-center gap-2 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Model Trained Successfully!
                </p>
                <ul className="text-sm text-muted-foreground list-disc pl-5">
                  <li><strong>MSE:</strong> {trainingStatus.mse.toFixed(4)}</li>
                  <li><strong>R2 Score:</strong> {trainingStatus.r2_score.toFixed(4)}</li>
                  <li><strong>Intercept:</strong> {trainingStatus.intercept.toFixed(2)}</li>
                  <li><strong>Coefficient:</strong> {trainingStatus.coef[0].toFixed(2)}</li>
                </ul>
              </div>
            )}
            {trainingError && (
              <p className="text-sm text-red-600 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                {trainingError}
              </p>
            )}
          </CardContent>
        </Card>
        <div className="col-span-full">
          <TrainPassFailModel />
        </div>
      </div>
    </div>
  )
}

