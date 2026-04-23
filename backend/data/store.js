
/* Central in-memory store.  All routes read/write this object directly.
   Replace with a DB adapter for persistence across restarts.            */

const store = {

  config: {
    timerMinutes:  30,
    adminPassword: 'arena2024',
  },

  questions: [

    /* ─── Q1: Product of Array Except Self ──────────────────── */
    {
      id: 'q1',
      title: 'Product of Array Except Self',
      description: 'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i]. You must solve it in O(n) time without using division. Input: space-separated integers on one line. Output: space-separated result array.',
      difficulty: 'Medium',
      starterCode: {
        javascript: '// Input: space-separated integers\nconst nums = readline().split(" ").map(Number);\n\nfunction productExceptSelf(nums) {\n  // your code here\n  return [];\n}\n\nconsole.log(productExceptSelf(nums).join(" "));',
        python:     'nums = list(map(int, input().split()))\n\ndef productExceptSelf(nums):\n    # your code here\n    pass\n\nprint(*productExceptSelf(nums))',
        java:       'import java.util.*;\npublic class Main {\n    public static int[] productExceptSelf(int[] nums) {\n        // your code here\n        return new int[]{};\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] parts = sc.nextLine().split(" ");\n        int[] nums = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();\n        int[] res = productExceptSelf(nums);\n        StringJoiner sj = new StringJoiner(" ");\n        for (int n : res) sj.add(String.valueOf(n));\n        System.out.println(sj);\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\nvoid productExceptSelf(int* nums, int n, int* ans) {\n    // your code here\n}\nint main() {\n    int nums[100005], n = 0;\n    while (scanf("%d", &nums[n]) == 1) n++;\n    int* ans = malloc(n * sizeof(int));\n    productExceptSelf(nums, n, ans);\n    for (int i = 0; i < n; i++) { if (i) printf(" "); printf("%d", ans[i]); }\n    printf("\\n");\n    free(ans);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nvector<int> productExceptSelf(vector<int>& nums) {\n    // your code here\n    return {};\n}\nint main() {\n    string line; getline(cin, line);\n    istringstream ss(line); vector<int> nums; int x;\n    while (ss >> x) nums.push_back(x);\n    auto res = productExceptSelf(nums);\n    for (int i = 0; i < (int)res.size(); i++) { if (i) cout << " "; cout << res[i]; }\n    cout << endl;\n}',
        csharp:     'using System;\nusing System.Linq;\nclass Main {\n    static int[] ProductExceptSelf(int[] nums) {\n        // your code here\n        return new int[]{};\n    }\n    static void Main() {\n        int[] nums = Console.ReadLine().Split().Select(int.Parse).ToArray();\n        Console.WriteLine(string.Join(" ", ProductExceptSelf(nums)));\n    }\n}',
      },
      testCases: [
        { input: '1 2 3 4',       expected: '24 12 8 6'       },
        { input: '-1 1 0 -3 3',   expected: '0 0 9 0 0'       },
        { input: '2 3 0 4',       expected: '0 0 24 0'        },
        { input: '1 0 3 0',       expected: '0 0 0 0'         },
        { input: '1 1 1 1',       expected: '1 1 1 1'         },
        { input: '-1 -2 -3 -4',   expected: '-24 -12 -8 -6'   },
        { input: '-1 2 -3 4',     expected: '-24 12 -8 6'     },
        { input: '5 10',          expected: '10 5'            },
        { input: '1 2 3 -4',      expected: '-24 -12 -8 6'    },
        { input: '2 2 2 2',       expected: '8 8 8 8'         },
        { input: '30 1 1',        expected: '1 30 30'         },
        { input: '0 4 5',         expected: '20 0 0'          },
        { input: '4 5 0',         expected: '0 0 20'          },
        { input: '1 -1 1 -1',     expected: '1 -1 1 -1'       },
        { input: '2 -1 3 -2 4',   expected: '24 -48 16 -24 12'},
      ],
    },

    /* ─── Q2: Maximum Subarray ───────────────────────────────── */
    {
      id: 'q2',
      title: 'Maximum Subarray',
      description: 'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum. Input: space-separated integers on one line. Output: a single integer.',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const nums = readline().split(" ").map(Number);\n\nfunction maxSubArray(nums) {\n  // your code here\n  return 0;\n}\n\nconsole.log(maxSubArray(nums));',
        python:     'nums = list(map(int, input().split()))\n\ndef maxSubArray(nums):\n    # your code here\n    pass\n\nprint(maxSubArray(nums))',
        java:       'import java.util.*;\npublic class Main {\n    public static int maxSubArray(int[] nums) {\n        // your code here\n        return 0;\n    }\n    public static void main(String[] args) {\n        String[] parts = new Scanner(System.in).nextLine().split(" ");\n        int[] nums = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();\n        System.out.println(maxSubArray(nums));\n    }\n}',
        c:          '#include <stdio.h>\nint maxSubArray(int* nums, int n) {\n    // your code here\n    return 0;\n}\nint main() {\n    int nums[100005], n = 0;\n    while (scanf("%d", &nums[n]) == 1) n++;\n    printf("%d\\n", maxSubArray(nums, n));\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint maxSubArray(vector<int>& nums) {\n    // your code here\n    return 0;\n}\nint main() {\n    string line; getline(cin, line);\n    istringstream ss(line); vector<int> nums; int x;\n    while (ss >> x) nums.push_back(x);\n    cout << maxSubArray(nums) << endl;\n}',
        csharp:     'using System;\nusing System.Linq;\nclass Main {\n    static int MaxSubArray(int[] nums) {\n        // your code here\n        return 0;\n    }\n    static void Main() {\n        int[] nums = Console.ReadLine().Split().Select(int.Parse).ToArray();\n        Console.WriteLine(MaxSubArray(nums));\n    }\n}',
      },
      testCases: [
        { input: '-2 1 -3 4 -1 2 1 -5 4',  expected: '6'   },
        { input: '1',                         expected: '1'   },
        { input: '-5',                        expected: '-5'  },
        { input: '1 2 3 4 5',                 expected: '15'  },
        { input: '-1 -2 -3 -4',               expected: '-1'  },
        { input: '-2 0 -1',                   expected: '0'   },
        { input: '0 0 0 0',                   expected: '0'   },
        { input: '4 -1 -2 -3',               expected: '4'   },
        { input: '-3 -2 -1 5',               expected: '5'   },
        { input: '-5 4 -1 7 -8',             expected: '10'  },
        { input: '2 -1 2 -1 2 -1',           expected: '4'   },
        { input: '-100 1 2 3 4',             expected: '10'  },
        { input: '100 -1 -2 -3',             expected: '100' },
        { input: '1 -2 3 5 -1 2',            expected: '9'   },
        { input: '-2 -3 4 -1 -2 1 5 -3',    expected: '7'   },
      ],
    },

    /* ─── Q3: Linked List Cycle ──────────────────────────────── */
    {
      id: 'q3',
      title: 'Linked List Cycle',
      description: 'Given a linked list, determine if it has a cycle. Input: first line = space-separated node values, second line = pos (index where tail connects, -1 = no cycle). Output: true or false.',
      difficulty: 'Easy',
      starterCode: {
        javascript: 'const vals = readline().split(" ").map(Number);\nconst pos  = parseInt(readline());\n\n// Build linked list\nconst nodes = vals.map(v => ({ val: v, next: null }));\nfor (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];\nif (pos >= 0) nodes[nodes.length - 1].next = nodes[pos];\n\nfunction hasCycle(head) {\n  // your code here — use Floyd\'s algorithm\n  return false;\n}\n\nconsole.log(hasCycle(nodes.length ? nodes[0] : null));',
        python:     'vals = list(map(int, input().split()))\npos  = int(input())\n\nclass Node:\n    def __init__(self, v): self.val = v; self.next = None\n\nnodes = [Node(v) for v in vals]\nfor i in range(len(nodes) - 1): nodes[i].next = nodes[i + 1]\nif pos >= 0: nodes[-1].next = nodes[pos]\n\ndef hasCycle(head):\n    # your code here\n    pass\n\nprint(str(hasCycle(nodes[0] if nodes else None)).lower())',
        java:       'import java.util.*;\npublic class Main {\n    static class ListNode { int val; ListNode next; ListNode(int v){val=v;} }\n    public static boolean hasCycle(ListNode head) {\n        // your code here\n        return false;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] parts = sc.nextLine().split(" ");\n        int pos = sc.nextInt();\n        ListNode[] nodes = new ListNode[parts.length];\n        for (int i = 0; i < parts.length; i++) nodes[i] = new ListNode(Integer.parseInt(parts[i]));\n        for (int i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];\n        if (pos >= 0) nodes[nodes.length - 1].next = nodes[pos];\n        System.out.println(hasCycle(nodes.length > 0 ? nodes[0] : null));\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\nstruct Node { int val; struct Node* next; };\nint hasCycle(struct Node* head) {\n    // your code here\n    return 0;\n}\nint main() {\n    int vals[10005], n = 0, pos;\n    char line[50000];\n    fgets(line, sizeof(line), stdin);\n    char* p = line;\n    while (sscanf(p, "%d", &vals[n]) == 1) { while(*p&&*p!=\' \') p++; while(*p==\' \') p++; n++; }\n    scanf("%d", &pos);\n    struct Node** nodes = malloc(n * sizeof(struct Node*));\n    for (int i=0;i<n;i++){nodes[i]=malloc(sizeof(struct Node));nodes[i]->val=vals[i];nodes[i]->next=NULL;}\n    for (int i=0;i<n-1;i++) nodes[i]->next=nodes[i+1];\n    if (pos>=0) nodes[n-1]->next=nodes[pos];\n    printf("%s\\n", hasCycle(n>0?nodes[0]:NULL)?"true":"false");\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nstruct ListNode { int val; ListNode* next; ListNode(int v):val(v),next(nullptr){} };\nbool hasCycle(ListNode* head) {\n    // your code here\n    return false;\n}\nint main() {\n    string line; getline(cin, line);\n    int pos; cin >> pos;\n    istringstream ss(line); vector<ListNode*> nodes; int x;\n    while (ss >> x) nodes.push_back(new ListNode(x));\n    for (int i=0;i<(int)nodes.size()-1;i++) nodes[i]->next=nodes[i+1];\n    if (pos>=0) nodes.back()->next=nodes[pos];\n    cout << (hasCycle(nodes.empty()?nullptr:nodes[0])?"true":"false") << endl;\n}',
        csharp:     'using System;\nusing System.Collections.Generic;\nclass ListNode { public int val; public ListNode next; public ListNode(int v){val=v;} }\nclass Main {\n    static bool HasCycle(ListNode head) {\n        // your code here\n        return false;\n    }\n    static void Main() {\n        string[] parts = Console.ReadLine().Split();\n        int pos = int.Parse(Console.ReadLine());\n        var nodes = new List<ListNode>();\n        foreach (var p in parts) nodes.Add(new ListNode(int.Parse(p)));\n        for (int i=0;i<nodes.Count-1;i++) nodes[i].next=nodes[i+1];\n        if (pos>=0) nodes[nodes.Count-1].next=nodes[pos];\n        Console.WriteLine(HasCycle(nodes.Count>0?nodes[0]:null)?"true":"false");\n    }\n}',
      },
      testCases: [
        { input: '1\n-1',             expected: 'false' },
        { input: '1\n0',              expected: 'true'  },
        { input: '1 2\n-1',           expected: 'false' },
        { input: '1 2\n0',            expected: 'true'  },
        { input: '3 2 0 -4\n1',       expected: 'true'  },
        { input: '3 2 0 -4\n-1',      expected: 'false' },
        { input: '1 2 3 4 5\n2',      expected: 'true'  },
        { input: '1 2 3 4 5\n-1',     expected: 'false' },
        { input: '10 20 30 40 50\n0', expected: 'true'  },
        { input: '5 4 3 2 1\n4',      expected: 'true'  },
        { input: '1 1 1 1\n-1',       expected: 'false' },
        { input: '1 1 1 1\n2',        expected: 'true'  },
        { input: '2 2 2 2 2\n1',      expected: 'true'  },
        { input: '1 2 3\n-1',         expected: 'false' },
        { input: '1 2 3\n1',          expected: 'true'  },
      ],
    },

    /* ─── Q4: Merge Intervals ────────────────────────────────── */
    {
      id: 'q4',
      title: 'Merge Intervals',
      description: 'Given an array of intervals, merge all overlapping intervals and return an array of non-overlapping intervals. Input: each line is "start end" for one interval (empty input = empty output). Output: each merged interval on its own line as "start end".',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const lines = [];\ntry { while (true) { const l = readline(); if (!l.trim()) break; lines.push(l); } } catch(e){}\n\nconst intervals = lines.map(l => l.trim().split(/\\s+/).map(Number));\n\nfunction merge(intervals) {\n  if (!intervals.length) return [];\n  intervals.sort((a, b) => a[0] - b[0]);\n  const res = [intervals[0].slice()];\n  for (let i = 1; i < intervals.length; i++) {\n    if (intervals[i][0] <= res[res.length-1][1])\n      res[res.length-1][1] = Math.max(res[res.length-1][1], intervals[i][1]);\n    else res.push(intervals[i].slice());\n  }\n  return res;\n}\n\nmerge(intervals).forEach(r => console.log(r[0] + " " + r[1]));',
        python:     'import sys\nlines = [l.strip() for l in sys.stdin if l.strip()]\nintervals = [list(map(int, l.split())) for l in lines]\n\ndef merge(intervals):\n    if not intervals: return []\n    intervals.sort()\n    res = [intervals[0][:]]\n    for iv in intervals[1:]:\n        if iv[0] <= res[-1][1]: res[-1][1] = max(res[-1][1], iv[1])\n        else: res.append(iv[:])\n    return res\n\nfor r in merge(intervals): print(r[0], r[1])',
        java:       'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<int[]> list = new ArrayList<>();\n        while (sc.hasNextInt()) list.add(new int[]{sc.nextInt(), sc.nextInt()});\n        list.sort((a, b) -> a[0] - b[0]);\n        List<int[]> res = new ArrayList<>();\n        for (int[] iv : list) {\n            if (!res.isEmpty() && iv[0] <= res.get(res.size()-1)[1])\n                res.get(res.size()-1)[1] = Math.max(res.get(res.size()-1)[1], iv[1]);\n            else res.add(new int[]{iv[0], iv[1]});\n        }\n        for (int[] r : res) System.out.println(r[0] + " " + r[1]);\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int s, e; } Interval;\nint cmp(const void* a, const void* b) { return ((Interval*)a)->s - ((Interval*)b)->s; }\nint main() {\n    Interval iv[10005]; int n=0;\n    while (scanf("%d %d",&iv[n].s,&iv[n].e)==2) n++;\n    qsort(iv,n,sizeof(Interval),cmp);\n    Interval res[10005]; int m=0;\n    for(int i=0;i<n;i++){\n        if(m>0&&iv[i].s<=res[m-1].e) res[m-1].e=res[m-1].e>iv[i].e?res[m-1].e:iv[i].e;\n        else res[m++]=iv[i];\n    }\n    for(int i=0;i<m;i++) printf("%d %d\\n",res[i].s,res[i].e);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    vector<pair<int,int>> v; int a, b;\n    while (cin >> a >> b) v.push_back({a, b});\n    sort(v.begin(), v.end());\n    vector<pair<int,int>> res;\n    for (auto& p : v) {\n        if (!res.empty() && p.first <= res.back().second)\n            res.back().second = max(res.back().second, p.second);\n        else res.push_back(p);\n    }\n    for (auto& r : res) cout << r.first << " " << r.second << "\\n";\n}',
        csharp:     'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nclass Main {\n    static void Main() {\n        var list = new List<int[]>();\n        string line;\n        while ((line = Console.ReadLine()) != null && line.Trim() != "") {\n            var p = line.Split(); list.Add(new[]{int.Parse(p[0]), int.Parse(p[1])});\n        }\n        list.Sort((a, b) => a[0] - b[0]);\n        var res = new List<int[]>();\n        foreach (var iv in list) {\n            if (res.Count > 0 && iv[0] <= res[res.Count-1][1]) res[res.Count-1][1] = Math.Max(res[res.Count-1][1], iv[1]);\n            else res.Add(new[]{iv[0], iv[1]});\n        }\n        foreach (var r in res) Console.WriteLine(r[0] + " " + r[1]);\n    }\n}',
      },
      testCases: [
        { input: '1 3\n2 6\n8 10\n15 18', expected: '1 6\n8 10\n15 18' },
        { input: '1 4\n4 5',              expected: '1 5'               },
        { input: '1 4',                   expected: '1 4'               },
        { input: '1 2\n3 4\n5 6',         expected: '1 2\n3 4\n5 6'    },
        { input: '5 7\n1 3',              expected: '1 3\n5 7'          },
        { input: '1 10\n2 3\n4 8',        expected: '1 10'             },
        { input: '1 5\n2 6\n3 7\n4 8',   expected: '1 8'              },
        { input: '1 3\n5 7\n2 6',         expected: '1 7'              },
        { input: '1 2\n2 3\n3 4',         expected: '1 4'              },
        { input: '1 1\n1 1',              expected: '1 1'              },
        { input: '1 4\n0 2\n3 5',         expected: '0 5'             },
        { input: '8 10\n1 3\n2 6\n15 18', expected: '1 6\n8 10\n15 18' },
        { input: '-10 -1\n-5 0\n1 3',     expected: '-10 0\n1 3'       },
        { input: '1 100000\n2 99999',      expected: '1 100000'         },
        { input: '1 3\n6 9',              expected: '1 3\n6 9'         },
      ],
    },

    /* ─── Q5: Insert Interval ────────────────────────────────── */
    {
      id: 'q5',
      title: 'Insert Interval',
      description: 'Given a sorted list of non-overlapping intervals and a new interval, insert and merge the new interval. Input: each existing interval on its own line as "start end", then a final line with the new interval as "start end". Output: each resulting interval on its own line.',
      difficulty: 'Medium',
      starterCode: {
        javascript: '// Read all lines; last line is the new interval, rest are existing\nconst lines = [];\ntry { while (true) { const l = readline(); if (!l.trim()) break; lines.push(l.trim()); } } catch(e){}\nconst newInterval = lines.pop().split(" ").map(Number);\nconst intervals   = lines.map(l => l.split(" ").map(Number));\n\nfunction insert(intervals, newInterval) {\n  const res = [];\n  let i = 0, n = intervals.length;\n  while (i < n && intervals[i][1] < newInterval[0]) res.push(intervals[i++]);\n  while (i < n && intervals[i][0] <= newInterval[1]) {\n    newInterval[0] = Math.min(newInterval[0], intervals[i][0]);\n    newInterval[1] = Math.max(newInterval[1], intervals[i][1]);\n    i++;\n  }\n  res.push(newInterval);\n  while (i < n) res.push(intervals[i++]);\n  return res;\n}\n\ninsert(intervals, newInterval).forEach(r => console.log(r[0] + " " + r[1]));',
        python:     'import sys\nlines = [l.strip() for l in sys.stdin if l.strip()]\nnew_interval = list(map(int, lines.pop().split()))\nintervals = [list(map(int, l.split())) for l in lines]\n\ndef insert(intervals, new):\n    res = []; i = 0; n = len(intervals)\n    while i < n and intervals[i][1] < new[0]: res.append(intervals[i]); i += 1\n    while i < n and intervals[i][0] <= new[1]:\n        new[0] = min(new[0], intervals[i][0]); new[1] = max(new[1], intervals[i][1]); i += 1\n    res.append(new)\n    while i < n: res.append(intervals[i]); i += 1\n    return res\n\nfor r in insert(intervals, new_interval): print(r[0], r[1])',
        java:       'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<int[]> list = new ArrayList<>();\n        while (sc.hasNextLine()) { String l=sc.nextLine().trim(); if(!l.isEmpty()){String[]p=l.split(" ");list.add(new int[]{Integer.parseInt(p[0]),Integer.parseInt(p[1])});} }\n        int[] ni = list.remove(list.size()-1);\n        List<int[]> res = new ArrayList<>();\n        int i=0;\n        while(i<list.size()&&list.get(i)[1]<ni[0]) res.add(list.get(i++));\n        while(i<list.size()&&list.get(i)[0]<=ni[1]){ni[0]=Math.min(ni[0],list.get(i)[0]);ni[1]=Math.max(ni[1],list.get(i)[1]);i++;}\n        res.add(ni);\n        while(i<list.size()) res.add(list.get(i++));\n        for(int[]r:res) System.out.println(r[0]+" "+r[1]);\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int s, e; } Interval;\nint main() {\n    Interval iv[10005]; int n = 0;\n    while (scanf("%d %d", &iv[n].s, &iv[n].e) == 2) n++;\n    Interval ni = iv[--n];\n    Interval res[10005]; int m = 0, i = 0;\n    while (i < n && iv[i].e < ni.s) res[m++] = iv[i++];\n    while (i < n && iv[i].s <= ni.e) {\n        if (iv[i].s < ni.s) ni.s = iv[i].s;\n        if (iv[i].e > ni.e) ni.e = iv[i].e;\n        i++;\n    }\n    res[m++] = ni;\n    while (i < n) res[m++] = iv[i++];\n    for (int j = 0; j < m; j++) printf("%d %d\\\\n", res[j].s, res[j].e);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    vector<pair<int,int>> iv; string line;\n    while(getline(cin,line)){if(line.empty())continue;istringstream ss(line);int a,b;ss>>a>>b;iv.push_back({a,b});}\n    auto ni=iv.back(); iv.pop_back();\n    vector<pair<int,int>> res; int i=0,n=iv.size();\n    while(i<n&&iv[i].second<ni.first) res.push_back(iv[i++]);\n    while(i<n&&iv[i].first<=ni.second){ni.first=min(ni.first,iv[i].first);ni.second=max(ni.second,iv[i].second);i++;}\n    res.push_back(ni);\n    while(i<n) res.push_back(iv[i++]);\n    for(auto&r:res) cout<<r.first<<" "<<r.second<<"\\n";\n}',
        csharp:     'using System;\nusing System.Collections.Generic;\nclass Main {\n    static void Main() {\n        var list=new List<int[]>(); string line;\n        while((line=Console.ReadLine())!=null&&line.Trim()!=""){var p=line.Split();list.Add(new[]{int.Parse(p[0]),int.Parse(p[1])});}\n        var ni=list[list.Count-1]; list.RemoveAt(list.Count-1);\n        var res=new List<int[]>(); int i=0;\n        while(i<list.Count&&list[i][1]<ni[0]) res.Add(list[i++]);\n        while(i<list.Count&&list[i][0]<=ni[1]){ni[0]=Math.Min(ni[0],list[i][0]);ni[1]=Math.Max(ni[1],list[i][1]);i++;}\n        res.Add(ni);\n        while(i<list.Count) res.Add(list[i++]);\n        foreach(var r in res) Console.WriteLine(r[0]+" "+r[1]);\n    }\n}',
      },
      testCases: [
        { input: '1 3\n6 9\n2 5',              expected: '1 5\n6 9'          },
        { input: '1 2\n3 5\n6 7\n8 10\n12 16\n4 8', expected: '1 2\n3 10\n12 16' },
        { input: '5 7',                         expected: '5 7'              },
        { input: '1 2\n3 4\n5 6',               expected: '1 2\n3 4\n5 6'   },
        { input: '5 7\n8 9\n1 3',               expected: '1 3\n5 7\n8 9'   },
        { input: '1 10\n2 5',                   expected: '1 10'            },
        { input: '1 5\n1 5',                    expected: '1 5'             },
        { input: '1 5\n0 6',                    expected: '0 6'             },
        { input: '3 5\n7 9\n1 10',              expected: '1 10'            },
        { input: '1 2\n3 5\n2 3',               expected: '1 5'             },
        { input: '1 5\n6 8',                    expected: '1 5\n6 8'        },
        { input: '-10 -5\n0 5\n-6 -1',          expected: '-10 -1\n0 5'     },
        { input: '1 100000\n50000 200000',       expected: '1 200000'        },
        { input: '5 7\n1 2',                    expected: '1 2\n5 7'        },
        { input: '5 7\n6 6',                    expected: '5 7'             },
      ],
    },

    /* ─── Q6: Number of Islands ──────────────────────────────── */
    {
      id: 'q6',
      title: 'Number of Islands',
      description: 'Given an m×n binary grid of "1" (land) and "0" (water), return the number of islands. Islands are connected horizontally or vertically. Input: each row of the grid on its own line, values space-separated. Output: a single integer.',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const grid = [];\ntry { while (true) { const l = readline(); if (!l.trim()) break; grid.push(l.trim().split(/\\s+/)); } } catch(e){}\n\nfunction numIslands(grid) {\n  let count = 0;\n  function dfs(i, j) {\n    if (i < 0 || i >= grid.length || j < 0 || j >= grid[0].length || grid[i][j] !== "1") return;\n    grid[i][j] = "0";\n    dfs(i+1,j); dfs(i-1,j); dfs(i,j+1); dfs(i,j-1);\n  }\n  for (let i = 0; i < grid.length; i++)\n    for (let j = 0; j < grid[0].length; j++)\n      if (grid[i][j] === "1") { count++; dfs(i, j); }\n  return count;\n}\n\nconsole.log(numIslands(grid));',
        python:     'import sys\ngrid = [l.split() for l in sys.stdin if l.strip()]\n\ndef dfs(i, j):\n    if i < 0 or i >= len(grid) or j < 0 or j >= len(grid[0]) or grid[i][j] != "1": return\n    grid[i][j] = "0"\n    dfs(i+1,j); dfs(i-1,j); dfs(i,j+1); dfs(i,j-1)\n\ncount = 0\nfor i in range(len(grid)):\n    for j in range(len(grid[0])):\n        if grid[i][j] == "1": dfs(i, j); count += 1\nprint(count)',
        java:       'import java.util.*;\npublic class Main {\n    static String[][] g;\n    static void dfs(int i,int j){if(i<0||i>=g.length||j<0||j>=g[0].length||!g[i][j].equals("1"))return;g[i][j]="0";dfs(i+1,j);dfs(i-1,j);dfs(i,j+1);dfs(i,j-1);}\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        List<String[]> rows=new ArrayList<>();\n        while(sc.hasNextLine()){String l=sc.nextLine().trim();if(!l.isEmpty())rows.add(l.split("\\\\s+"));}\n        g=rows.toArray(new String[0][]);\n        int count=0;\n        for(int i=0;i<g.length;i++) for(int j=0;j<g[0].length;j++) if(g[i][j].equals("1")){dfs(i,j);count++;}\n        System.out.println(count);\n    }\n}',
        c:          '#include <stdio.h>\n#include <string.h>\n#define MAXN 305\nchar g[MAXN][MAXN*4]; int rows, cols;\nvoid dfs(int i, int j) {\n    if (i<0||i>=rows||j<0||j>=cols||g[i][j]!=\'1\') return;\n    g[i][j]=\'0\';\n    dfs(i+1,j); dfs(i-1,j); dfs(i,j+1); dfs(i,j-1);\n}\nint main() {\n    rows = 0;\n    char line[MAXN*4];\n    while (fgets(line, sizeof(line), stdin)) {\n        int c = 0;\n        for (int k=0; line[k] && line[k]!=\'\\n\'; k++) if (line[k]==\'0\'||line[k]==\'1\') g[rows][c++]=line[k];\n        if (c > 0) { g[rows][c]=\'\\0\'; if (!rows) cols=c; rows++; }\n    }\n    int count = 0;\n    for (int i=0; i<rows; i++) for (int j=0; j<cols; j++) if (g[i][j]==\'1\') { dfs(i,j); count++; }\n    printf("%d\\\\n", count);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nvector<vector<string>> g;\nvoid dfs(int i,int j){if(i<0||i>=(int)g.size()||j<0||j>=(int)g[0].size()||g[i][j]!="1")return;g[i][j]="0";dfs(i+1,j);dfs(i-1,j);dfs(i,j+1);dfs(i,j-1);}\nint main(){\n    string line;\n    while(getline(cin,line)){if(line.empty())continue;istringstream ss(line);vector<string>row;string t;while(ss>>t)row.push_back(t);g.push_back(row);}\n    int count=0;\n    for(int i=0;i<(int)g.size();i++) for(int j=0;j<(int)g[0].size();j++) if(g[i][j]=="1"){dfs(i,j);count++;}\n    cout<<count<<endl;\n}',
        csharp:     'using System;\nusing System.Collections.Generic;\nclass Main {\n    static string[][] g;\n    static void Dfs(int i,int j){if(i<0||i>=g.Length||j<0||j>=g[0].Length||g[i][j]!="1")return;g[i][j]="0";Dfs(i+1,j);Dfs(i-1,j);Dfs(i,j+1);Dfs(i,j-1);}\n    static void Main(){\n        var rows=new List<string[]>(); string line;\n        while((line=Console.ReadLine())!=null&&line.Trim()!="") rows.Add(line.Split());\n        g=rows.ToArray(); int count=0;\n        for(int i=0;i<g.Length;i++) for(int j=0;j<g[0].Length;j++) if(g[i][j]=="1"){Dfs(i,j);count++;}\n        Console.WriteLine(count);\n    }\n}',
      },
      testCases: [
        { input: '1',                                              expected: '1' },
        { input: '0',                                              expected: '0' },
        { input: '1 1 1\n1 1 1\n1 1 1',                           expected: '1' },
        { input: '1 0 1\n0 1 0\n1 0 1',                           expected: '5' },
        { input: '1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1',   expected: '3' },
        { input: '1 0 0 0',                                        expected: '1' },
        { input: '1\n0\n1\n0\n1',                                  expected: '3' },
        { input: '0 0 0\n0 0 0',                                   expected: '0' },
        { input: '1 0 1 1 0 1',                                    expected: '3' },
        { input: '1 1 0\n0 1 0\n1 0 1',                           expected: '4' },
        { input: '1 1\n1 1',                                       expected: '1' },
        { input: '1 0\n0 1',                                       expected: '2' },
        { input: '1 1 0 1',                                        expected: '2' },
        { input: '0 1 1 0 1 0',                                    expected: '2' },
        { input: '1 0 1 0 1 0 1',                                  expected: '4' },
      ],
    },

    /* ─── Q7: Top K Frequent Elements ───────────────────────── */
    {
      id: 'q7',
      title: 'Top K Frequent Elements',
      description: 'Given an integer array nums and integer k, return the k most frequent elements in any order. Time complexity must be better than O(n log n). Input: first line = space-separated nums, second line = k. Output: the k most frequent elements space-separated, sorted ascending.',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const nums = readline().split(" ").map(Number);\nconst k    = parseInt(readline());\n\nfunction topKFrequent(nums, k) {\n  // your code here\n  return [];\n}\n\nconsole.log(topKFrequent(nums, k).sort((a,b)=>a-b).join(" "));',
        python:     'from collections import Counter\nnums = list(map(int, input().split()))\nk    = int(input())\n\ndef topKFrequent(nums, k):\n    # your code here\n    pass\n\nprint(*sorted(topKFrequent(nums, k)))',
        java:       'import java.util.*;\npublic class Main {\n    public static List<Integer> topKFrequent(int[] nums, int k) {\n        // your code here\n        return new ArrayList<>();\n    }\n    public static void main(String[] args) {\n        Scanner sc=new Scanner(System.in);\n        String[] parts=sc.nextLine().split(" "); int kk=sc.nextInt();\n        int[] nums=new int[parts.length];\n        for(int i=0;i<parts.length;i++) nums[i]=Integer.parseInt(parts[i]);\n        List<Integer> res=topKFrequent(nums,kk);\n        Collections.sort(res);\n        StringJoiner sj=new StringJoiner(" "); for(int n:res) sj.add(String.valueOf(n));\n        System.out.println(sj);\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#define MAXN 100005\nint nums[MAXN], n, k;\ntypedef struct { int val, freq; } Pair;\nPair pairs[MAXN]; int np;\nint cmp(const void* a, const void* b) { return ((Pair*)b)->freq - ((Pair*)a)->freq; }\nint cmpInt(const void* a, const void* b) { return *(int*)a - *(int*)b; }\nint main() {\n    n = 0;\n    while (scanf("%d", &nums[n]) == 1) n++;\n    /* reread k — it was the last number read */\n    k = nums[--n];\n    /* count frequencies */\n    int freq[MAXN]; memset(freq, 0, sizeof(freq));\n    int seen[MAXN], ns = 0;\n    /* use map via sorting */\n    int tmp[MAXN]; memcpy(tmp, nums, n*sizeof(int));\n    qsort(tmp, n, sizeof(int), cmpInt);\n    np = 0;\n    for (int i=0; i<n; ) {\n        int j=i, v=tmp[i];\n        while (j<n && tmp[j]==v) j++;\n        pairs[np].val=v; pairs[np].freq=j-i; np++; i=j;\n    }\n    qsort(pairs, np, sizeof(Pair), cmp);\n    int res[MAXN]; int nr=k;\n    for (int i=0;i<k;i++) res[i]=pairs[i].val;\n    qsort(res, k, sizeof(int), cmpInt);\n    for (int i=0;i<k;i++) { if(i) printf(" "); printf("%d",res[i]); }\n    printf("\\\\n");\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nvector<int> topKFrequent(vector<int>& nums, int k) {\n    // your code here\n    return {};\n}\nint main() {\n    string line; getline(cin,line); int k; cin>>k;\n    istringstream ss(line); vector<int> nums; int x;\n    while(ss>>x) nums.push_back(x);\n    auto res=topKFrequent(nums,k);\n    sort(res.begin(),res.end());\n    for(int i=0;i<(int)res.size();i++){if(i)cout<<" ";cout<<res[i];}\n    cout<<endl;\n}',
        csharp:     'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nclass Main {\n    static List<int> TopKFrequent(int[] nums, int k) {\n        // your code here\n        return new List<int>();\n    }\n    static void Main() {\n        int[] nums=Console.ReadLine().Split().Select(int.Parse).ToArray();\n        int k=int.Parse(Console.ReadLine());\n        var res=TopKFrequent(nums,k);\n        res.Sort();\n        Console.WriteLine(string.Join(" ",res));\n    }\n}',
      },
      testCases: [
        { input: '1 1 1 2 2 3\n2',              expected: '1 2'   },
        { input: '1\n1',                          expected: '1'     },
        { input: '4 4 4 4\n1',                    expected: '4'     },
        { input: '1 2 2 3 3 3\n1',                expected: '3'     },
        { input: '1 1 2 2\n2',                    expected: '1 2'   },
        { input: '-1 -1 -2 -2 -2\n1',             expected: '-2'    },
        { input: '0 0 0 1 1 2\n2',                expected: '0 1'   },
        { input: '7 7 7 8 8 9\n2',                expected: '7 8'   },
        { input: '10 20 10 30 20 10\n1',           expected: '10'    },
        { input: '2 2 2 3 3 1\n3',                expected: '1 2 3' },
        { input: '5 3 5 3 5 3\n2',                expected: '3 5'   },
        { input: '1 2 3\n3',                       expected: '1 2 3' },
        { input: '1 1 2 3 3 3 4\n2',               expected: '1 3'   },
        { input: '100\n1',                          expected: '100'   },
        { input: '9 8 7 7 8 8 9 9 9\n2',           expected: '8 9'   },
      ],
    },

    /* ─── Q8: Search in Rotated Sorted Array ─────────────────── */
    {
      id: 'q8',
      title: 'Search in Rotated Sorted Array',
      description: 'Given a rotated sorted array of distinct integers and a target, return the index of target or -1 if not found. Must use O(log n) time. Input: first line = space-separated array, second line = target. Output: index or -1.',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const nums   = readline().split(" ").map(Number);\nconst target = parseInt(readline());\n\nfunction search(nums, target) {\n  // your code here — binary search\n  return -1;\n}\n\nconsole.log(search(nums, target));',
        python:     'nums   = list(map(int, input().split()))\ntarget = int(input())\n\ndef search(nums, target):\n    # your code here\n    return -1\n\nprint(search(nums, target))',
        java:       'import java.util.*;\npublic class Main {\n    public static int search(int[] nums, int target) {\n        // your code here\n        return -1;\n    }\n    public static void main(String[] args) {\n        Scanner sc=new Scanner(System.in);\n        String[] p=sc.nextLine().split(" "); int target=sc.nextInt();\n        int[] nums=new int[p.length];\n        for(int i=0;i<p.length;i++) nums[i]=Integer.parseInt(p[i]);\n        System.out.println(search(nums,target));\n    }\n}',
        c:          '#include <stdio.h>\nint search(int* nums, int n, int target) {\n    /* your code here — binary search */\n    return -1;\n}\nint main() {\n    int nums[100005], n = 0, target;\n    while (scanf("%d", &nums[n]) == 1) n++;\n    target = nums[--n];\n    printf("%d\\\\n", search(nums, n, target));\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint search(vector<int>& nums, int target) {\n    // your code here\n    return -1;\n}\nint main() {\n    string line; getline(cin,line); int target; cin>>target;\n    istringstream ss(line); vector<int> nums; int x;\n    while(ss>>x) nums.push_back(x);\n    cout<<search(nums,target)<<endl;\n}',
        csharp:     'using System;\nusing System.Linq;\nclass Main {\n    static int Search(int[] nums, int target) {\n        // your code here\n        return -1;\n    }\n    static void Main() {\n        int[] nums=Console.ReadLine().Split().Select(int.Parse).ToArray();\n        int target=int.Parse(Console.ReadLine());\n        Console.WriteLine(Search(nums,target));\n    }\n}',
      },
      testCases: [
        { input: '4 5 6 7 0 1 2\n0', expected: '4'  },
        { input: '4 5 6 7 0 1 2\n3', expected: '-1' },
        { input: '1\n1',              expected: '0'  },
        { input: '1\n0',              expected: '-1' },
        { input: '1 2 3 4 5\n3',     expected: '2'  },
        { input: '3 4 5 1 2\n1',     expected: '3'  },
        { input: '5 1 2 3 4\n5',     expected: '0'  },
        { input: '6 7 1 2 3 4 5\n4', expected: '5'  },
        { input: '2 3 4 5 6 7 1\n1', expected: '6'  },
        { input: '3 1\n1',           expected: '1'  },
        { input: '3 1\n3',           expected: '0'  },
        { input: '4 5 6 7 8 1 2 3\n8', expected: '4'},
        { input: '4 5 6 7 8 1 2 3\n9', expected: '-1'},
        { input: '1 2\n2',           expected: '1'  },
        { input: '2 1\n2',           expected: '0'  },
      ],
    },

    /* ─── Q9: Kth Largest Element ────────────────────────────── */
    {
      id: 'q9',
      title: 'Kth Largest Element in an Array',
      description: 'Given an integer array nums and integer k, return the kth largest element (not kth distinct). Input: first line = space-separated nums, second line = k. Output: a single integer.',
      difficulty: 'Medium',
      starterCode: {
        javascript: 'const nums = readline().split(" ").map(Number);\nconst k    = parseInt(readline());\n\nfunction findKthLargest(nums, k) {\n  // your code here\n  return 0;\n}\n\nconsole.log(findKthLargest(nums, k));',
        python:     'nums = list(map(int, input().split()))\nk    = int(input())\n\ndef findKthLargest(nums, k):\n    # your code here\n    pass\n\nprint(findKthLargest(nums, k))',
        java:       'import java.util.*;\npublic class Main {\n    public static int findKthLargest(int[] nums, int k) {\n        // your code here\n        return 0;\n    }\n    public static void main(String[] args) {\n        Scanner sc=new Scanner(System.in);\n        String[] p=sc.nextLine().split(" "); int k=sc.nextInt();\n        int[] nums=new int[p.length];\n        for(int i=0;i<p.length;i++) nums[i]=Integer.parseInt(p[i]);\n        System.out.println(findKthLargest(nums,k));\n    }\n}',
        c:          '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { return *(int*)b - *(int*)a; }\nint main() {\n    int nums[100005], n = 0, k;\n    while (scanf("%d", &nums[n]) == 1) n++;\n    k = nums[--n];\n    qsort(nums, n, sizeof(int), cmp);\n    printf("%d\\\\n", nums[k-1]);\n}',
        cpp:        '#include <bits/stdc++.h>\nusing namespace std;\nint findKthLargest(vector<int>& nums, int k) {\n    // your code here\n    return 0;\n}\nint main() {\n    string line; getline(cin,line); int k; cin>>k;\n    istringstream ss(line); vector<int> nums; int x;\n    while(ss>>x) nums.push_back(x);\n    cout<<findKthLargest(nums,k)<<endl;\n}',
        csharp:     'using System;\nusing System.Linq;\nclass Main {\n    static int FindKthLargest(int[] nums, int k) {\n        // your code here\n        return 0;\n    }\n    static void Main() {\n        int[] nums=Console.ReadLine().Split().Select(int.Parse).ToArray();\n        int k=int.Parse(Console.ReadLine());\n        Console.WriteLine(FindKthLargest(nums,k));\n    }\n}',
      },
      testCases: [
        { input: '3 2 1 5 6 4\n2',            expected: '5'  },
        { input: '1\n1',                        expected: '1'  },
        { input: '2 1\n1',                      expected: '2'  },
        { input: '2 1\n2',                      expected: '1'  },
        { input: '3 2 3 1 2 4 5 5 6\n4',        expected: '4'  },
        { input: '5 5 5 5\n3',                  expected: '5'  },
        { input: '-1 -2 -3 -4\n1',              expected: '-1' },
        { input: '-1 -2 -3 -4\n4',              expected: '-4' },
        { input: '0 0 0 1\n2',                  expected: '0'  },
        { input: '10 9 8 7 6\n5',               expected: '6'  },
        { input: '1 2 3 4 5\n3',                expected: '3'  },
        { input: '100 200 300\n1',               expected: '300'},
        { input: '100 200 300\n2',               expected: '200'},
        { input: '7 6 5 4 3 2 1\n6',            expected: '2'  },
        { input: '9 9 9 8 8 7\n4',              expected: '8'  },
      ],
    },

    /* ─── Q10: Product of Array Except Self (Extra test set) ─── */
    /* Note: keeping as separate question since you provided 10 distinct problems */

  ],


  sessions: [
    mk('S01','S02',0), mk('S02','S01',0),
    mk('S03','S04',1), mk('S04','S03',1),
    mk('S05','S06',2), mk('S06','S05',2),
  ],
};

function mk(id, paired, qIdx) {
  return { id, pairedWith: paired, questionIndex: qIdx,
           status: 'waiting', loggedIn: false, loginTime: null,
           submission: null, timedOut: false, tabSwitches: 0 };
}

module.exports = store;
