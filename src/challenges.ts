export type Task = {
  game?: number;
  title: string;
  question: string;
  answer: string;
  options?: string[];
  code?: string;
  note: string;
};
export type Challenge = Task & { complete: () => void };
export const wiring: Task = {
  title: "Restore power",
  question:
    "Drag each cable from the left to the matching socket on the right. Release to plug it in.",
  answer: "",
  note: "Circuit online. Follow the lights to the University gate.",
};
export const labs: Record<string, Task> = {
  PROGRAMMING: {
    title: "Programming · C#",
    question:
      "Fill in the missing C# type for a 32-bit signed integer. Use the three-letter keyword.",
    code: "___ score = 42;\nConsole.WriteLine(score);",
    answer: "int",
    note: "An int stores whole numbers. This program prints 42.",
  },
  WEB: {
    title: "Web · HTML",
    question:
      "Complete the opening tag for a top-level heading. Type just the tag name.",
    code: "<___>My portfolio</h1>",
    answer: "h1",
    note: "The opening <h1> matches the closing </h1>.",
  },
  DATA: {
    title: "Data · SQL",
    question: "Which SQL keyword retrieves these names?",
    code: "___ name FROM students;",
    answer: "SELECT",
    note: "SELECT reads the name column from each row.",
  },
};
function quiz(
  title: string,
  question: string,
  options: string[],
  index: number,
  note: string,
): Task {
  return { title, question, options, answer: options[index], note };
}
export const offices = [
quiz("CTI","Which language did Felipe use alongside .NET during his internship?",["Rust", "Kotlin", "Visual Basic", "Swift"],2,"CTI \u00b7 Visual Basic"),
quiz("SPAI innova","Which enterprise tool did Felipe use with Java EE?",["Unity + Unreal", "WordPress + Drupal", "SAP + Oracle", "EKON KARAT"],3,"SPAI innova \u00b7 EKON KARAT"),
quiz("innovAhead","Which language did Felipe use for scripts with MySQL and Excel?",["Python", "Ruby", "Go", "Lua"],0,"innovAhead \u00b7 Python"),
quiz("Altia","Which tools did Felipe use for cross-platform apps?",["React Native + Expo", "Xamarin + .NET MAUI", "Flutter + Dart", "Ionic + Cordova"],1,"Altia \u00b7 Xamarin + .NET MAUI"),
quiz("Balidea","Which frameworks did Felipe use for testing?",["Jest + Mocha", "pytest + unittest", "NUnit + xUnit", "JUnit + Mockito"],2,"Balidea \u00b7 NUnit + xUnit"),
];
export const phone = quiz(
  "Telephone box",
  "In the classic Superman gag, what does Clark Kent use a phone booth for?",
  [
    "Calling a taxi",
    "Charging his phone",
    "Changing into his superhero costume",
    "Booking a flight",
  ],
  2,
  "Flight and Mustang unlocked! Press SPACE to start or stop flying. Drag to aim and press R to boost. Your car is parked near the start of the road.",
);
export const bristol: Task[] = [
  quiz(
    "Arrival",
    "Which country of the UK have you landed in when you arrive in Bristol?",
    ["England", "Wales", "Scotland", "Northern Ireland"],
    0,
    "Bristol is in south-west England.",
  ),
  {
    title: "Intensive English",
    question: "Complete the sentence with the present tense of ‘to be’.",
    code: "I ___ learning English in Bristol.",
    answer: "am",
    note: "I am learning English in Bristol.",
  },
  quiz(
    "International Mode",
    "When did Felipe spend three months in Bristol?",
    [
      "May – July 2022",
      "March – May 2023",
      "June – August 2024",
      "May – July 2023",
    ],
    3,
    "May to July 2023 · Three months abroad.",
  ),
];
export const lessons = [
  quiz(
    "Classroom",
    "In which year did Google Classroom launch?",
    ["2010","2014","2018","2020"],1,"Google launched Classroom in 2014."
  ),
  quiz("Cyber Mentor","What is phishing?",["Backing up files","Installing software updates","Using deceptive messages to steal personal information","Compressing a folder"],2,"Phishing tricks people into revealing information by pretending to be a trusted source."),
  quiz(
    "DAW Tutor",
    "Which group does Felipe tutor at ITEC?",
    ["First-year DAW", "Second-year DAW", "First-year DAM", "Second-year ASIR"],
    0,
    "Felipe tutors first-year Web Application Development students at ITEC.",
  ),
];

export const whaleQuiz=quiz("Ocean echoes · One Piece","Which crew did Laboon wait for after they promised to return to Twin Cape?",["The Heart Pirates","The Red Hair Pirates","The Whitebeard Pirates","The Rumbar Pirates"],3,"The Rumbar Pirates made that promise. Brook, their musician, still hopes to reunite with Laboon.")

import extra from './bank.json'
const bank:Record<string,Partial<Task>[]>=extra
const previous=new Map<string,number>()
export function version(key:string){
 const last=previous.get(key)
 let i=Math.floor(Math.random()*(last===undefined?5:4))
 if(last!==undefined&&i>=last)i++
 previous.set(key,i)
 return i
}
export function draw(task:Task):Task{
 const variants=bank[task.title]
 if(!variants)return task
 const i=version(task.title)
 const result=i?{...task,...variants[i-1]}:{...task}
 if(task===phone)result.note=task.note
 if(result.options){
   const o=result.options.slice()
   for(let j=o.length-1;j>0;j--){
     const n=Math.floor(Math.random()*(j+1))
     ;[o[n],o[j]]=[o[j],o[n]]
   }
   result.options=o
 }
 return result
}
