
/* Central in-memory store.  All routes read/write this object directly.
   Replace with a DB adapter for persistence across restarts.            */

const store = {

  config: {
    timerMinutes:  30,
    adminPassword: 'arena2024',
  },

  questions: [
    {
      id: 'q1',
      title: 'Sum of Two Numbers',
      description: 'Read two integers (one per line) and print their sum.',
      difficulty: 'Easy',
      starterCode: {
        javascript: 'const a = parseInt(readline());\nconst b = parseInt(readline());\nconsole.log(a + b);',
        python:     'a = int(input())\nb = int(input())\nprint(a + b)',
        java:       'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.println(sc.nextInt() + sc.nextInt());\n    }\n}',
        c:          '#include <stdio.h>\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("%d\\n", a + b);\n    return 0;\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    int a, b; cin >> a >> b;\n    cout << a + b << endl;\n}',
        csharp:     'using System;\nclass Main {\n    static void Main() {\n        int a = int.Parse(Console.ReadLine());\n        int b = int.Parse(Console.ReadLine());\n        Console.WriteLine(a + b);\n    }\n}',
      },
      testCases: [
        { input: '3\n5',     expected: '8'   },
        { input: '10\n20',   expected: '30'  },
        { input: '-1\n1',    expected: '0'   },
        { input: '100\n200', expected: '300' },
        { input: '0\n0',     expected: '0'   },
      ],
    },
    {
      id: 'q2',
      title: 'Reverse a String',
      description: 'Read a string and print it reversed.',
      difficulty: 'Easy',
      starterCode: {
        javascript: 'const s = readline();\nconsole.log(s.split("").reverse().join(""));',
        python:     's = input()\nprint(s[::-1])',
        java:       'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        String s = new Scanner(System.in).nextLine();\n        System.out.println(new StringBuilder(s).reverse());\n    }\n}',
        c:          '#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[1000];\n    scanf("%s", s);\n    int n = strlen(s);\n    for (int i = n-1; i >= 0; i--) putchar(s[i]);\n    puts("");\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    string s; cin >> s;\n    reverse(s.begin(), s.end());\n    cout << s << endl;\n}',
        csharp:     'using System;\nclass Main {\n    static void Main() {\n        char[] a = Console.ReadLine().ToCharArray();\n        Array.Reverse(a);\n        Console.WriteLine(new string(a));\n    }\n}',
      },
      testCases: [
        { input: 'hello',   expected: 'olleh'  },
        { input: 'abcd',    expected: 'dcba'   },
        { input: 'racecar', expected: 'racecar'},
        { input: 'OpenAI',  expected: 'IAnepO' },
      ],
    },
    {
      id: 'q3',
      title: 'Count Vowels',
      description: 'Read a string and print the count of vowels (a e i o u), case-insensitive.',
      difficulty: 'Easy',
      starterCode: {
        javascript: 'const s = readline().toLowerCase();\nconsole.log(s.split("").filter(c => "aeiou".includes(c)).length);',
        python:     's = input().lower()\nprint(sum(1 for c in s if c in "aeiou"))',
        java:       'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        String s = new Scanner(System.in).nextLine().toLowerCase();\n        int n = 0;\n        for (char c : s.toCharArray()) if ("aeiou".indexOf(c) >= 0) n++;\n        System.out.println(n);\n    }\n}',
        c:          '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nint main() {\n    char s[1000]; fgets(s, sizeof(s), stdin);\n    int n = 0;\n    for (int i = 0; s[i]; i++) { char c = tolower(s[i]); if (c=="a"||c=="e"||c=="i"||c=="o"||c=="u") n++; }\n    printf("%d\\n", n);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    string s; getline(cin,s);\n    int n=0;\n    for(char c:s){ c=tolower(c); if(string("aeiou").find(c)!=string::npos) n++; }\n    cout<<n<<endl;\n}',
        csharp:     'using System;\nclass Main {\n    static void Main() {\n        string s = Console.ReadLine().ToLower();\n        int n = 0;\n        foreach (char c in s) if ("aeiou".Contains(c)) n++;\n        Console.WriteLine(n);\n    }\n}',
      },
      testCases: [
        { input: 'hello',      expected: '2' },
        { input: 'beautiful',  expected: '5' },
        { input: 'rhythm',     expected: '0' },
        { input: 'AEIOU',      expected: '5' },
        { input: 'Code Arena', expected: '5' },
      ],
    },
  ],

  /* Session schema:
     id, pairedWith, questionIndex,
     status: 'waiting' | 'active' | 'submitted' | 'timedout',
     loggedIn: bool,   loginTime: ISO | null,
     submission: null | { code, language, results, passed, total, allPassed, timestamp },
     timedOut: bool
  */
  sessions: [
    mk('S01','S02',0), mk('S02','S01',0),
    mk('S03','S04',1), mk('S04','S03',1),
    mk('S05','S06',2), mk('S06','S05',2),
  ],
};

function mk(id, paired, qIdx) {
  return { id, pairedWith: paired, questionIndex: qIdx,
           status: 'waiting', loggedIn: false, loginTime: null,
           submission: null, timedOut: false };
}

module.exports = store;
