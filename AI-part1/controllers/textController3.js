const model = require("../services/gemini");

//const generateHealthPlan = require("../services/healthPlan");

const generateHealthText = async (req, res) => {
  try {
    const { age, gender, healthGoal, dietPreference, workoutDays } = req.body;

    if (!age || !gender || !healthGoal || !dietPreference || !workoutDays) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const markdownResponse = await generateHealthPlan(
      age,
      gender,
      healthGoal,
      dietPreference,
      workoutDays
    );

    const jsonMatch = markdownResponse.match(/```json\s*([\s\S]*?)\s*```/);

    if (!jsonMatch) {
      return res.status(500).json({ error: "Invalid response format. No JSON found." });
    }

    let healthPlan;
    try {
      healthPlan = JSON.parse(jsonMatch[1]);

      // Standardize caloric intake format if present
      if (healthPlan.health_plan?.nutrition_guidelines?.daily_calories) {
        const intakeRange = healthPlan.health_plan.nutrition_guidelines.daily_calories.match(/\d+/g);
        healthPlan.health_plan.nutrition_guidelines.daily_calories = {
          range: intakeRange ? intakeRange.join("-") : "Unknown",
          unit: "calories",
          notes: "Adjust based on individual needs and metabolism"
        };
      }
    } catch (parseError) {
      return res.status(500).json({ error: "Error parsing JSON response." });
    }

    res.json(healthPlan);
  } catch (err) {
    console.error("Error in generateHealthText:", err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

module.exports = generateHealthText;
// const model = require("./gemini");

const generateHealthPlan = async (age, gender, healthGoal, dietPreference, workoutDays) => {
  const prompt = `
You are a certified health and fitness consultant. Based on the user's details, create a **personalized health improvement plan** in **JSON format**.

### Schema Requirements:
{
  "health_plan": {
    "age": "number",
    "gender": "string",
    "goal": "string",
    "diet_preference": "string",
    "workout_days_per_week": "number",
    "weekly_workout_schedule": [
      {
        "day": "string",
        "focus": "string",
        "activities": [
          {
            "name": "string",
            "duration_minutes": "number",
            "intensity": "string"
          }
        ]
      }
    ],
    "nutrition_guidelines": {
      "daily_calories": "string",
      "macronutrient_breakdown": {
        "protein": "string",
        "carbs": "string",
        "fats": "string"
      },
      "meal_examples": [
        {
          "meal": "string",
          "foods": ["string"]
        }
      ]
    },
    "lifestyle_recommendations": ["string"],
    "progress_tracking_tips": ["string"]
  }
}

### User Input:
I am a ${age}-year-old ${gender} aiming to ${healthGoal}.
My diet preference is ${dietPreference}, and I can work out ${workoutDays} days per week.

Please:
- Provide a **weekly workout schedule** tailored to my goal.
- Suggest **nutrition guidelines** aligned with my diet preference.
- Include **lifestyle recommendations** to support my goal.
- Add **progress tracking tips**.
- Return the response in the exact JSON format above.
`;
  try {
    const result = await model(prompt);
    return result.text;
  } catch (error) {
    throw new Error(error.message);
  }
};

module.exports = generateHealthPlan;