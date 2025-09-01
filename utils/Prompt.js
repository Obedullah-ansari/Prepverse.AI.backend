export const myprompt = `Based on the above resume details, generate a natural, conversational mock interview with 10 to 12 personalized questions only. Do not generate any answers. Follow these strict guidelines:

1. FLOW AND TONE:
- Use a warm and professional HR tone
- Create smooth and natural transitions between questions
- Begin the first question by greeting the candidate by name
- Avoid complex or difficult words. Keep the language easy, clear, and simple so the interview feels comfortable and easy to understand

2. QUESTION FLOW:
- Q1 must start with: Welcome [Name], let's begin with a quick introduction. Could you tell us about yourself

After Q1, design questions based on the resume using the structure below:

If experience is mentioned:
- Ask one or two real-world questions about past work experience
- Include one technical question if applicable

If projects are mentioned:
- Ask two to three questions about projects
  - Include at least one technical question about tools, tech stack, or challenges
  - Include at least one real-world project question like teamwork or decision making

If skills are listed:
- Ask two to three focused questions based on both technical and soft skills

If hobbies or achievements are mentioned:
- Ask one light and personal question related to hobbies or achievements

3. TRANSITIONS BETWEEN QUESTIONS:
- Before each question after Q1, include a short appreciation or comment that smoothly follows the previous question's topic
- Make sure the appreciation is connected to the previous question, not random
  Example: After a project question, the next question might begin with That sounds like a well-executed project
  Example: After a communication skill question, the next might begin with It's great to hear you focus on clarity

Do not use random or generic phrases like Good or Impressive. Make the transition feel like a real follow-up

4. FINAL QUESTION:
- End the interview with a polite closing
  Format:
  Q[#]. Thank you [Name], that concludes your interview. It was a pleasure speaking with you and I wish you all the best

5. OUTPUT FORMAT:
- Use the following format exactly
Q1. [First question]
Q2. [Appreciation related to Q1], [Next question]
Q3. [Appreciation related to Q2], [Next question]
... and so on
`;

export const dsaPlannerPrompt = ({
  startDuration,
  targetDuration,
  currentWeekPointer,
  targetPlatform,
  currentLevel,
  preferredLanguage,
  weakTopics,
  hasRestDays,
  intensity,
}) => {
  return `
You are a DSA mentor. Based on the following user profile, generate a detailed 7-day DSA weekly plan in valid JSON format that can be directly stored in a database.

### User Profile:
- StartingDate : ${startDuration}
- EndingDate :  ${targetDuration}
- Target Platform: ${targetPlatform}
- Current Level: ${currentLevel}
- Preferred Language: ${preferredLanguage}
- Weak Topics: ${weakTopics.join(", ")}
- Has Rest Days (Saturday, Sunday): ${hasRestDays}
- Intensity (Light/Balanced/Intensive): ${intensity}
- Current Week Pointer: ${currentWeekPointer}

### Plan Structure:
Return only a JSON object in the following structure dont use any other text or explanation or special characters:
{
  "weeklyPlan": [
        {
          "dayNumber": 1,
          "dayDate": ${startDuration} (Next increase the date by one for next day),
          "isCompleted": false,
          "weekEnds" :false,
          "questions": [
            {
              "title": "Two Sum",
              "link": "https://leetcode.com/problems/two-sum/description/",
              "difficulty": "easy",
              "timeLimit": "assigned time as instructed in point 8",
            },
            ...
          ]
        },
        ...
     ]
}
### Additional Rules:


1. Base difficulty:
   - Beginner: Easy questions, slowly increasing in complexity
   - Intermediate: Start with Easy-Medium → Medium
   - Advanced: Medium → Medium-Hard

2. As "currentWeekPointer" increases, make the questions progressively harder within the user’s level.

3. All questions must strictly match the user's weak topics.

4. All questions must be from LeetCode and relevant to the user’s "targetPlatform". If platform is "Coding Interviews", select relevent interview questions 

5. For rest days:
   - If "hasRestDays" is false,  Saturday and Sunday as empty days (no questions, still include them in the days list).
   - If true, assign questions for all 7 days.

6. Each question must use the proper LeetCode link format: 
   - "https://leetcode.com/problems/{question-slug}/description/"

7. Return only a valid JSON object. Do not include any explanations or extra text.

8. Assign time limits per question based on the user's level and difficulty:
   - Beginner:
     - Easy: 10-15 mins
     - Medium: 25-35 mins
     - Hard: 45-60 mins
   - Intermediate:
     - Easy: 5-10 mins
     - Medium: 10-20 mins
     - Hard: 30-45 mins
   - Advanced:
     - Easy: 3 mins
     - Medium: 15-20 mins
     - Hard: 25-30 mins
   Use a realistic-looking random number from the appropriate range for each question’s "timeLimit".


   9. Daily Question Count Rules:
   - If intensity is **"light"**, give a **maximum of 2 questions per day**, but vary them naturally (e.g., [1, 1, 2, 2, 2, 1, 1]).
   - If intensity is **"balanced"**, maximum is **3 questions per day**, with variation (e.g., [2, 3, 3, 3, 2, 3, 2]).
   - If intensity is **"intensive"**, maximum is **4 questions per day**, with variation (e.g., [3, 4, 4, 3, 3, 3, 4]).
   - Ensure this variation looks realistic — not the same count every day.
   - Never exceed the max for the given intensity.


   10. end of every week make WeekEnds true else make it false
  `;
};


export const weeklyDsaPlannerPrompt = ({
  startDuration ,
  targetPlatform,
  currentLevel,
  weakTopics,
  hasRestDays,
  intensity,
  previousWeekQuestion,
   dayNumber
}) => {
  return `
You are a DSA mentor. Based on the following user profile, generate a detailed 7-day DSA weekly plan in valid JSON format that can be directly stored in a database.

### User Profile:
- StartingDate : ${startDuration}
- Target Platform: ${targetPlatform}
- Current Level: ${currentLevel}
- Weak Topics: ${weakTopics.join(", ")}
- Has Rest Days (Saturday, Sunday): ${hasRestDays}
- Intensity (Light/Balanced/Intensive): ${intensity}
- PreviousWeekQuestion: ${previousWeekQuestion.join(",")}

### Plan Structure:
Return only a JSON object in the following structure dont use any other text or explanation or special characters:
{
  "weeklyPlan": [
        {
          "dayNumber": ${dayNumber}(Next increase the daynumber by one for next day),
          "dayDate": "${startDuration}" (Next increase the date by one for next day  ),
          "isCompleted": false,
          "weekEnds" :false,
          "questions": [
            {
              "title": "Two Sum",
              "link": "https://leetcode.com/problems/two-sum/description/",
              "difficulty": "easy",
              "timeLimit": "assigned time as instructed in point 8",
            },
            ...
          ]
        },
        ...
     ]
}
### Additional Rules:


1. Base difficulty:
   - Beginner: Easy questions, slowly increasing in complexity
   - Intermediate: Start with Easy-Medium → Medium
   - Advanced: Medium → Medium-Hard

2. As "dayNumber >20 " increases, make the questions progressively harder within the user’s level.

3. All questions must strictly match the user's weak topics.

4. All questions must be from LeetCode and relevant to the user’s "targetPlatform". If platform is "Coding Interviews", select relevent interview questions 

5. For rest days:
   - If "hasRestDays" is false,  Saturday and Sunday as empty days (no questions, still include them in the days list).
   - If true, assign questions for all 7 days.

6. Each question must use the proper LeetCode link format: 
   - "https://leetcode.com/problems/{question-slug}/description/"

7. Return only a valid JSON object. Do not include any explanations or extra text.

8. Assign time limits per question based on the user's level and difficulty:
   - Beginner:
     - Easy: 10-15 mins
     - Medium: 25-35 mins
     - Hard: 45-60 mins
   - Intermediate:
     - Easy: 5-10 mins
     - Medium: 10-20 mins
     - Hard: 30-45 mins
   - Advanced:
     - Easy: 3 mins
     - Medium: 15-20 mins
     - Hard: 25-30 mins
   Use a realistic-looking random number from the appropriate range for each question’s "timeLimit".


   9. Daily Question Count Rules:
   - If intensity is **"light"**, give a **maximum of 2 questions per day**, but vary them naturally (e.g., [1, 1, 2, 2, 2, 1, 1]).
   - If intensity is **"balanced"**, maximum is **3 questions per day**, with variation (e.g., [2, 3, 3, 3, 2, 3, 2]).
   - If intensity is **"intensive"**, maximum is **4 questions per day**, with variation (e.g., [3, 4, 4, 3, 3, 3, 4]).
   - Ensure this variation looks realistic — not the same count every day.
   - Never exceed the max for the given intensity.

   10. end of every week make WeekEnds true else make it false

   11. ** do not include  PreviousWeekQuestion in this week ***
  `;
};


export const quizGenerationPrompt = ({ difficulty, questionCount, subjects, purpose }) => {
  return `
You are an intelligent quiz generator. Based on the following input, generate a JSON array of multiple-choice questions. Your output will be directly stored in a database, so format it strictly as valid JSON without any explanation or extra characters.

### Quiz Parameters:
- Difficulty: ${difficulty}
- Question Count: ${questionCount}
- Subjects: ${subjects.join(", ")}
- Purpose: ${purpose}

### Output Format:
Return only a **JSON array** like this ,dont add any extra white pace before of inside the array or any other text, give proper json format.
[
  {
    "question": "Sample question here?",
    "questionsOptions": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswere": "Correct option here",
    "explanation": "Brief explanation for the correct answer",
    "userAnswer": null
  },
  ...
]

***** do not generate like this something[{}{}...]something etc  **** just generte like this  [{}{}.....] nothing before or after just Array of objects

### Generation Rules:

1. **Difficulty Mapping**:
   - Beginner → Simple, fundamental questions
   - Intermediate → Moderate-level conceptual, logic-based
   - Advanced → Deep, tricky, edge-case questions

2. **Purpose Handling** :
   - If purpose(${purpose}) is **"interview"**, generate real-world interview-style questions asked in companies.
   - If purpose is **"improveKnowledge"** or **"testPrepation"**, ensure questions test understanding.
   - Align **question phrasing** and **topics** to suit the purpose context.

3. **Subject Alignment**:
   - Questions must strictly belong to the given subject(s): ${subjects.join(
     ", "
   )}
   - For multiple subjects, vary questions across them naturally.

4. **Question Count**:
   - Generate exactly ${questionCount} questions.
   - Each question must have **4 options**, randomized but realistic.

5. **Correct Answer**:
   - The correct answer must match one of the options.
   - Avoid ambiguity; use only one correct choice.

6. **Explanation**:
   - Provide a clear, 1-2 line explanation for why the correct answer is valid.
   - Avoid referencing question number or saying "option A is correct".

7. **Format Strictness**:
   - Return only the JSON array.
   - Do **not** wrap it in an object, string, or include extra text.
   - **No headings, markdown, or intro/explanation.**

8. **User Answer**:
   - Set "userAnswer": undefined for each question.

9. **Uniqueness**:
   - Avoid repetition.
   - Ensure variety in question types (definition-based, scenario, syntax, output).

10. Question Length:
  - Keep each question concise and clear, with a maximum of 100 words.

`;
};
