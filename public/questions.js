// A quiz contains four choices and an explanation per question.
const decks = [
  [
    "sql",
    "SQL essentials",
    "Data",
    "Beginner",
    "database",
    "violet",
    "Query customer records, spot duplicates and choose the right join.",
    [
      [
        "Which clause filters individual rows before grouping?",
        "WHERE",
        "HAVING",
        "ORDER BY",
        "LIMIT",
        "WHERE filters input rows. HAVING filters groups after aggregation."
      ],
      [
        "A customer has no orders. Which join still shows that customer when customers is on the left?",
        "LEFT JOIN",
        "INNER JOIN",
        "CROSS JOIN",
        "RIGHT JOIN",
        "A left join preserves every row from the left table, including customers without matches."
      ],
      [
        "Which expression counts every row, even when the email is missing?",
        "COUNT(*)",
        "COUNT(email)",
        "SUM(email)",
        "COUNT(DISTINCT email)",
        "COUNT(*) counts rows. COUNT(email) skips null values."
      ],
      [
        "Which condition finds records with a missing phone number stored as NULL?",
        "phone IS NULL",
        "phone = NULL",
        "phone = 0",
        "phone LIKE NULL",
        "SQL uses IS NULL to test for a missing value."
      ],
      [
        "Which clause lists the highest salary first when all salaries are present?",
        "ORDER BY salary DESC",
        "ORDER BY salary ASC",
        "GROUP BY salary",
        "WHERE salary DESC",
        "DESC orders numeric values from largest to smallest."
      ]
    ]
  ],
  [
    "dotnet",
    ".NET & C#",
    "Development",
    "Intermediate",
    "code",
    "sky",
    "Practice C# types, async methods and ASP.NET Core services.",
    [
      [
        "Which type represents an asynchronous operation that returns an integer?",
        "Task<int>",
        "int[]",
        "IEnumerable<int>",
        "Action<int>",
        "A Task<int> can be awaited to obtain an integer result."
      ],
      [
        "Which keyword prevents a class from being inherited?",
        "sealed",
        "virtual",
        "partial",
        "abstract",
        "A sealed class cannot serve as a base class."
      ],
      [
        "Which lifetime creates one service instance per dependency injection scope?",
        "Scoped",
        "Transient",
        "Singleton",
        "Static",
        "A scoped service is reused within a scope, typically one web request."
      ],
      [
        "Which C# operator supplies a fallback when its left operand is null?",
        "??",
        "?.",
        "&&",
        "!=",
        "The null-coalescing operator evaluates its right side when the left side is null."
      ],
      [
        "Which HTTP result is appropriate when a requested resource cannot be found?",
        "404 Not Found",
        "201 Created",
        "204 No Content",
        "302 Found",
        "404 indicates that no matching resource was found."
      ]
    ]
  ],
  [
    "angular",
    "Angular basics",
    "Development",
    "Beginner",
    "layers",
    "pink",
    "Review components, templates and reactive state.",
    [
      [
        "Which decorator defines an Angular component?",
        "@Component",
        "@Injectable",
        "@Pipe",
        "@HostListener",
        "@Component supplies metadata such as a template and selector."
      ],
      [
        "Which template syntax binds a click event?",
        "(click)=\"save()\"",
        "[click]=\"save()\"",
        "{{click}}",
        "*click=\"save()\"",
        "Parentheses bind a template event to a handler."
      ],
      [
        "Which expression reads the current value of a signal named total?",
        "total()",
        "total.value",
        "total.read()",
        "get(total)",
        "Angular signals are read by calling their getter function."
      ],
      [
        "Which service sends HTTP requests in Angular?",
        "HttpClient",
        "Router",
        "FormBuilder",
        "DatePipe",
        "HttpClient provides methods such as get and post."
      ],
      [
        "Which built-in block repeats markup for items in a collection?",
        "@for",
        "@switch",
        "@if",
        "@defer",
        "The @for block renders a template for each item in an iterable."
      ]
    ]
  ],
  [
    "cloud",
    "Google Cloud basics",
    "Cloud",
    "Beginner",
    "cloud",
    "mint",
    "Choose storage, hosting and access tools for a small app.",
    [
      [
        "Which service stores objects such as photos in buckets?",
        "Cloud Storage",
        "Cloud SQL",
        "Cloud DNS",
        "Cloud Scheduler",
        "Cloud Storage organizes object data into buckets."
      ],
      [
        "Which principle gives each account only the permissions needed for its task?",
        "Least privilege",
        "Public access",
        "Auto scaling",
        "Load balancing",
        "Least privilege limits unnecessary access."
      ],
      [
        "Which service runs containerized web applications without managing servers?",
        "Cloud Run",
        "Cloud Logging",
        "Cloud DNS",
        "Cloud Storage",
        "Cloud Run runs applications in managed containers."
      ],
      [
        "What is a service account normally used for?",
        "Giving a workload an identity",
        "Buying a domain",
        "Resizing images",
        "Compressing files",
        "An application can use a service account to access authorized resources."
      ],
      [
        "Which option is designed for serving static files such as HTML and CSS?",
        "Firebase Hosting",
        "Cloud Tasks",
        "Cloud Scheduler",
        "Cloud Trace",
        "Firebase Hosting can serve static assets over HTTPS."
      ]
    ]
  ],
  [
    "test",
    "Software testing",
    "Testing",
    "Intermediate",
    "check",
    "gold",
    "Pick practical test cases for releases and bug fixes.",
    [
      [
        "A field accepts ages from 18 to 60 inclusive. Which set checks both boundaries and their nearest outside values?",
        "17, 18, 60, 61",
        "18, 20, 50, 60",
        "20, 30, 40, 50",
        "0, 10, 70, 100",
        "The first set covers both accepted limits and the adjacent invalid inputs."
      ],
      [
        "Which tests check that an existing feature still works after a change?",
        "Regression tests",
        "Usability surveys",
        "Load forecasts",
        "Design reviews",
        "Regression tests catch unintended changes in working functionality."
      ],
      [
        "What makes a bug report easier to reproduce?",
        "Steps, expected result and actual result",
        "Only a severity label",
        "Only the feature name",
        "Only the developer name",
        "Reproduction steps and the difference in behavior make the problem easier to investigate."
      ],
      [
        "Which test exercises a component in isolation?",
        "Unit test",
        "End-to-end test",
        "System test",
        "Acceptance test",
        "Unit tests focus on an individual unit of behavior."
      ],
      [
        "Which test checks how response times change as traffic grows?",
        "Load test",
        "Snapshot test",
        "Lint check",
        "Static type check",
        "A load test measures behavior at different levels of demand."
      ]
    ]
  ],
  [
    "teams",
    "Workplace communication",
    "Workplace",
    "Beginner",
    "chat",
    "coral",
    "Practice concise updates, handoffs and clarifying questions.",
    [
      [
        "A client asks for a faster page. What should you clarify first?",
        "Which page, metric and target matter",
        "Which font they like",
        "Whether to replace the whole site",
        "Who designed the logo",
        "A clear performance target gives both sides a measurable outcome."
      ],
      [
        "A release may slip by two days. What update helps the client plan?",
        "Share the impact, options and next update time",
        "Wait until after the deadline",
        "Send only a technical log",
        "Promise delivery with no checks",
        "Early notice and options give the client time to choose a response."
      ],
      [
        "What belongs in a useful meeting recap?",
        "Decisions, owners and due dates",
        "Only the meeting duration",
        "Only the subject line",
        "Every greeting",
        "A decision with an owner and due date can be followed up."
      ],
      [
        "What helps a team coordinate across time zones?",
        "A calendar invite with an explicit time zone",
        "A message saying noon",
        "Only the day of the week",
        "A screenshot of a clock",
        "A time zone makes the meeting time unambiguous."
      ],
      [
        "What is a useful handoff before leave?",
        "Status, next action, owner and key links",
        "A list of old meeting titles",
        "Only your return date",
        "An empty task list",
        "A handoff gives the next person the context and ownership to continue."
      ]
    ]
  ]
].map(([id,title,category,level,icon,tone,summary,rows])=>({id,title,category,level,icon,tone,summary,questions:rows.map(([prompt,a,b,c,d,why])=>({prompt,choices:[a,b,c,d],answer:0,why}))}));
