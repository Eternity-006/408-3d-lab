// 408 Data Structures Pure-TypeScript Exact Algorithm & Simulation Engine
// Zero React/Three imports so it bundles cleanly into Node unit verification.

// ============================================================================
// 1. LINEAR LISTS (Linked List Reversal, Fast/Slow Midpoint, Sequential Insert)
// ============================================================================

export type LinearMode = 'reverse' | 'midpoint' | 'seq_insert';

export interface LinearNodeSnap {
  id: number;
  val: number;
  nextId: number | null; // logical pointer target id (for linked list arrow rendering)
  addr: string;
}

export interface LinearStep {
  nodes: LinearNodeSnap[];
  pointers: Record<string, number>; // pointerName -> node index in nodes[]
  movedIndices?: number[];
  insertedIndex?: number;
  note: string;
  activeCodeLine: number; // 1-based
}

export interface LinearSimResult {
  codeLines: string[];
  steps: LinearStep[];
  shiftCount?: number;
}

export function simulateLinkedList(
  mode: LinearMode,
  values: number[],
  insertPos = 3,
  insertVal = 99,
): LinearSimResult {
  const vals = values.length > 0 ? values.slice(0, 7) : [10, 20, 30, 40, 50];
  const makeAddr = (id: number) => `0x${(0x1000 + id * 0x10).toString(16).toUpperCase()}`;

  if (mode === 'seq_insert') {
    const k = Math.max(1, Math.min(vals.length + 1, Math.round(insertPos)));
    const codeLines = [
      'bool ListInsert(SqList &L, int k, int e) {',
      '  if (k < 1 || k > L.length + 1) return false;',
      '  for (int j = L.length; j >= k; j--)',
      '    L.data[j] = L.data[j - 1]; // 元素后移',
      '  L.data[k - 1] = e;           // 插入新元素',
      '  L.length++;',
      '  return true;',
      '}',
    ];
    const arr: (number | null)[] = [...vals, null];
    const steps: LinearStep[] = [];
    const buildNodes = (a: (number | null)[]) =>
      a.map((v, idx) => ({ id: idx, val: v ?? 0, nextId: v === null ? -1 : idx + 1, addr: `[${idx}]` }));

    steps.push({
      nodes: buildNodes(arr),
      pointers: { k: k - 1, j: vals.length },
      note: `准备在位序 k=${k}（下标 ${k - 1}）插入元素 ${insertVal}，当前表长 ${vals.length}，需从后往前移动 ${vals.length - k + 1} 个元素。`,
      activeCodeLine: 2,
    });

    for (let j = vals.length; j >= k; j--) {
      arr[j] = arr[j - 1];
      arr[j - 1] = null;
      steps.push({
        nodes: buildNodes(arr),
        pointers: { k: k - 1, j },
        movedIndices: [j],
        note: `执行 L.data[${j}] = L.data[${j - 1}]，将元素 ${arr[j]} 向右移动一格以腾出空位。`,
        activeCodeLine: 4,
      });
    }

    arr[k - 1] = insertVal;
    steps.push({
      nodes: buildNodes(arr),
      pointers: { k: k - 1 },
      insertedIndex: k - 1,
      note: `空位已就绪！写入 L.data[${k - 1}] = ${insertVal}，表长增至 ${vals.length + 1}。共移动元素 ${vals.length - k + 1} 次。`,
      activeCodeLine: 5,
    });

    return { codeLines, steps, shiftCount: vals.length - k + 1 };
  }

  if (mode === 'midpoint') {
    const codeLines = [
      'LNode* FindMid(LNode *L) {',
      '  LNode *slow = L->next, *fast = L->next;',
      '  while (fast && fast->next) {',
      '    slow = slow->next;        // 慢指针走 1 步',
      '    fast = fast->next->next;  // 快指针走 2 步',
      '  }',
      '  return slow;                // 中间结点',
      '}',
    ];
    const baseNodes: LinearNodeSnap[] = vals.map((v, i) => ({
      id: i,
      val: v,
      nextId: i + 1 < vals.length ? i + 1 : null,
      addr: makeAddr(i),
    }));
    const steps: LinearStep[] = [];
    let slow = 0;
    let fast = 0;
    steps.push({
      nodes: baseNodes,
      pointers: { slow, fast },
      note: `初始化 slow 与 fast 均指向首元结点 ${vals[0]}（下标 0）。`,
      activeCodeLine: 2,
    });
    while (fast < vals.length && fast + 1 < vals.length) {
      slow += 1;
      fast = Math.min(vals.length - 1, fast + 2);
      const isEnd = !(fast < vals.length && fast + 1 < vals.length);
      steps.push({
        nodes: baseNodes,
        pointers: { slow, fast },
        note: isEnd
          ? `slow 移至 ${vals[slow]}，fast 移至尾结点 ${vals[fast]}，下轮 fast->next 为空循环结束！`
          : `slow 前进 1 步至 ${vals[slow]}，fast 前进 2 步至 ${vals[fast]}。`,
        activeCodeLine: 5,
      });
    }
    steps.push({
      nodes: baseNodes,
      pointers: { slow, fast },
      insertedIndex: slow,
      note: `找到中间结点 ${vals[slow]}（位序 ${slow + 1}/${vals.length}）！2019 年 408 第 41 题重排链表第一步正是此技巧。`,
      activeCodeLine: 7,
    });
    return { codeLines, steps };
  }

  // Default: 'reverse' — In-place reversal (3-pointer / head-insertion equivalent)
  const codeLines = [
    'LNode* ReverseList(LNode *L) {',
    '  LNode *pre = NULL, *p = L->next, *r;',
    '  while (p != NULL) {',
    '    r = p->next;   // ① 暂存后继防断链！',
    '    p->next = pre; // ② 指针原地翻转',
    '    pre = p;       // ③ pre 前移',
    '    p = r;         // ④ p 前移',
    '  }',
    '  L->next = pre; return L;',
    '}',
  ];
  const nodes: LinearNodeSnap[] = vals.map((v, i) => ({
    id: i,
    val: v,
    nextId: i + 1 < vals.length ? i + 1 : null,
    addr: makeAddr(i),
  }));
  const clone = (arr: LinearNodeSnap[]) => arr.map((x) => ({ ...x }));
  const steps: LinearStep[] = [];
  let pre: number | null = null;
  let p: number | null = 0;

  steps.push({
    nodes: clone(nodes),
    pointers: { p: 0 },
    note: `初始状态：pre=NULL，p 指向首元结点 ${vals[0]}。准备逐结点翻转 next 指针。`,
    activeCodeLine: 2,
  });

  while (p !== null) {
    const r: number | null = nodes[p].nextId;
    const ptrs1: Record<string, number> = { p };
    if (pre !== null) ptrs1.pre = pre;
    if (r !== null) ptrs1.r = r;
    steps.push({
      nodes: clone(nodes),
      pointers: ptrs1,
      note: `暂存后继 r = ${r !== null ? vals[r] : 'NULL'}，防止下一步修改 p->next 后丢失剩余链表！`,
      activeCodeLine: 4,
    });

    nodes[p].nextId = pre;
    steps.push({
      nodes: clone(nodes),
      pointers: ptrs1,
      movedIndices: [p],
      note: `翻转指针：将结点 ${vals[p]} 的 next 改指向 ${pre !== null ? vals[pre] : 'NULL'}。`,
      activeCodeLine: 5,
    });

    pre = p;
    p = r;
    const ptrs2: Record<string, number> = { pre };
    if (p !== null) ptrs2.p = p;
    steps.push({
      nodes: clone(nodes),
      pointers: ptrs2,
      note: `双指针同步后移：pre → ${vals[pre]}，p → ${p !== null ? vals[p] : 'NULL'}。`,
      activeCodeLine: 7,
    });
  }

  steps.push({
    nodes: clone(nodes),
    pointers: pre !== null ? { pre } : {},
    insertedIndex: pre ?? undefined,
    note: `逆置完成！新头结点 L->next 指向 ${pre !== null ? vals[pre] : 'NULL'}，空间复杂度 O(1)，时间复杂度 O(n)。`,
    activeCodeLine: 9,
  });

  return { codeLines, steps };
}

// ============================================================================
// 2. STACK (Infix->Postfix), CIRCULAR QUEUE & KMP (408 1-based next / nextval!)
// ============================================================================

export interface RpnStep {
  tokenIdx: number;
  token: string;
  opStack: string[];
  output: string;
  note: string;
  activeCodeLine: number;
}

export function simulateInfixToPostfix(expr: string): { codeLines: string[]; tokens: string[]; steps: RpnStep[]; result: string } {
  const clean = expr.replace(/\s+/g, '') || 'A+B*(C-D)-E/F';
  const tokens = clean.match(/[A-Za-z0-9]+|[+\-*/()]/g) ?? ['A', '+', 'B'];
  const prec = (op: string) => (op === '+' || op === '-' ? 1 : op === '*' || op === '/' ? 2 : 0);
  const codeLines = [
    'for (each token x in infix) {',
    '  if (isOperand(x)) output += x;          // 操作数直出',
    '  else if (x == "(") push(S, x);',
    '  else if (x == ")") pop until "(";',
    '  else { // 运算符：弹出优先级 ≥ x 的栈顶',
    '    while (!empty(S) && top!="(" && prio(top)>=prio(x))',
    '      output += pop(S);',
    '    push(S, x);',
    '  }',
    '} while (!empty(S)) output += pop(S);',
  ];

  const stack: string[] = [];
  let output = '';
  const steps: RpnStep[] = [];

  tokens.forEach((tok, idx) => {
    if (/^[A-Za-z0-9]+$/.test(tok)) {
      output += tok;
      steps.push({ tokenIdx: idx, token: tok, opStack: [...stack], output, note: `操作数 ${tok} 直接追加到后缀表达式末尾。`, activeCodeLine: 2 });
    } else if (tok === '(') {
      stack.push(tok);
      steps.push({ tokenIdx: idx, token: tok, opStack: [...stack], output, note: `遇到左括号 "("，无条件压入运算符栈。`, activeCodeLine: 3 });
    } else if (tok === ')') {
      while (stack.length > 0 && stack[stack.length - 1] !== '(') {
        output += stack.pop()!;
      }
      if (stack.length > 0 && stack[stack.length - 1] === '(') stack.pop();
      steps.push({ tokenIdx: idx, token: tok, opStack: [...stack], output, note: `遇到右括号 ")"，依次弹出运算符直到 "(" 并丢弃一对括号。`, activeCodeLine: 4 });
    } else {
      const popped: string[] = [];
      while (stack.length > 0 && stack[stack.length - 1] !== '(' && prec(stack[stack.length - 1]) >= prec(tok)) {
        const p = stack.pop()!;
        popped.push(p);
        output += p;
      }
      stack.push(tok);
      steps.push({
        tokenIdx: idx,
        token: tok,
        opStack: [...stack],
        output,
        note: popped.length > 0 ? `弹出更高/同优先级运算符 ${popped.join(', ')} 后，将 "${tok}" 入栈。` : `栈顶优先级低于 "${tok}"，直接入栈。`,
        activeCodeLine: 8,
      });
    }
  });

  if (stack.length > 0) {
    const rest: string[] = [];
    while (stack.length > 0) {
      const p = stack.pop()!;
      if (p !== '(') {
        rest.push(p);
        output += p;
      }
    }
    steps.push({
      tokenIdx: tokens.length - 1,
      token: 'EOF',
      opStack: [],
      output,
      note: `扫描完毕！将栈中剩余运算符 ${rest.join(', ')} 依次弹出，得到最终后缀表达式 ${output}。`,
      activeCodeLine: 10,
    });
  }

  return { codeLines, tokens, steps, result: output };
}

export function calcCircularQueue(front: number, rear: number, maxSize = 8) {
  const f = ((front % maxSize) + maxSize) % maxSize;
  const r = ((rear % maxSize) + maxSize) % maxSize;
  return {
    front: f,
    rear: r,
    maxSize,
    count: (r - f + maxSize) % maxSize,
    isEmpty: f === r,
    isFull: (r + 1) % maxSize === f,
  };
}

/**
 * 408 Standard 1-Based KMP next[] and nextval[] computation.
 * Returned arrays have length = pattern.length, where index 0 stores 1-based next[1] (= 0),
 * index 1 stores next[2] (= 1), ..., index j-1 stores next[j].
 */
export function computeKmpNext(pattern: string): { next: number[]; nextval: number[] } {
  const p = pattern || 'abaabcac';
  const m = p.length;
  // Build 1-based array internally: next1[1..m]
  const next1: number[] = new Array(m + 1).fill(0);
  const nextval1: number[] = new Array(m + 1).fill(0);

  let i = 1;
  let j = 0;
  next1[1] = 0;
  while (i < m) {
    if (j === 0 || p[i - 1] === p[j - 1]) {
      i++;
      j++;
      next1[i] = j;
    } else {
      j = next1[j];
    }
  }

  nextval1[1] = 0;
  for (let k = 2; k <= m; k++) {
    if (p[k - 1] === p[next1[k] - 1]) {
      nextval1[k] = nextval1[next1[k]];
    } else {
      nextval1[k] = next1[k];
    }
  }

  return {
    next: next1.slice(1),
    nextval: nextval1.slice(1),
  };
}

export interface KmpStep {
  i: number; // 1-based index in text
  j: number; // 1-based index in pattern (0 means shift pattern +1)
  matched: boolean;
  isJump: boolean;
  jumpFromJ?: number;
  jumpToJ?: number;
  foundAt?: number; // 1-based starting position
  note: string;
  activeCodeLine: number;
}

export function simulateKmp(text: string, pattern: string, useNextVal: boolean) {
  const S = (text || 'ababaabcac').slice(0, 14);
  const T = (pattern || 'abaabcac').slice(0, 10);
  const { next, nextval } = computeKmpNext(T);
  const tbl = useNextVal ? nextval : next;
  const tblName = useNextVal ? 'nextval' : 'next';

  const codeLines = [
    'int Index_KMP(SString S, SString T, int next[]) {',
    '  int i = 1, j = 1;',
    '  while (i <= S.len && j <= T.len) {',
    '    if (j == 0 || S[i] == T[j]) { ++i; ++j; }',
    `    else j = ${tblName}[j]; // 失配回跳！i 不回溯`,
    '  }',
    '  if (j > T.len) return i - T.len;',
    '  return 0;',
    '}',
  ];

  const steps: KmpStep[] = [];
  let i = 1;
  let j = 1;
  let guard = 0;

  while (i <= S.length && j <= T.length && guard < 80) {
    guard++;
    if (j === 0) {
      steps.push({
        i,
        j: 0,
        matched: false,
        isJump: false,
        note: `j == 0，主串指针 i 前移至 ${i + 1}，模式串指针复位为 j = 1。`,
        activeCodeLine: 4,
      });
      i++;
      j = 1;
    } else if (S[i - 1] === T[j - 1]) {
      steps.push({
        i,
        j,
        matched: true,
        isJump: false,
        note: `匹配成功！S[${i}]='${S[i - 1]}' == T[${j}]='${T[j - 1]}'，双指针同步右移。`,
        activeCodeLine: 4,
      });
      i++;
      j++;
    } else {
      const targetJ = tbl[j - 1];
      steps.push({
        i,
        j,
        matched: false,
        isJump: true,
        jumpFromJ: j,
        jumpToJ: targetJ,
        note: `失配！S[${i}]='${S[i - 1]}' ≠ T[${j}]='${T[j - 1]}'，i 不回溯，查表 j = ${tblName}[${j}] = ${targetJ}。`,
        activeCodeLine: 5,
      });
      j = targetJ;
    }
  }

  const foundAt = j > T.length ? i - T.length : 0;
  steps.push({
    i: Math.min(i, S.length),
    j: Math.min(j, T.length),
    matched: foundAt > 0,
    isJump: false,
    foundAt,
    note: foundAt > 0 ? `匹配成功！模式串首次出现于主串第 ${foundAt} 个字符（1-based）处。` : `扫描结束，主串中未找到匹配子串。`,
    activeCodeLine: foundAt > 0 ? 7 : 8,
  });

  return { text: S, pattern: T, next, nextval, codeLines, steps, foundAt };
}

// ============================================================================
// 3. BINARY TREE TRAVERSAL, INORDER THREADING & HUFFMAN
// ============================================================================

export interface TreeNodePos {
  id: string;
  label: string;
  x: number;
  y: number;
  left?: string;
  right?: string;
  parent?: string;
}

export const FIXED_BINARY_TREE: TreeNodePos[] = [
  { id: 'A', label: 'A', x: 0, y: 2.5, left: 'B', right: 'C' },
  { id: 'B', label: 'B', x: -2.6, y: 1.35, left: 'D', right: 'E', parent: 'A' },
  { id: 'C', label: 'C', x: 2.6, y: 1.35, left: 'F', right: 'G', parent: 'A' },
  { id: 'D', label: 'D', x: -3.9, y: 0.25, parent: 'B' },
  { id: 'E', label: 'E', x: -1.3, y: 0.25, parent: 'B' },
  { id: 'F', label: 'F', x: 1.3, y: 0.25, parent: 'C' },
  { id: 'G', label: 'G', x: 3.9, y: 0.25, parent: 'C' },
];

export interface TraversalStep {
  currentId: string;
  visitedIds: string[];
  struct: string[]; // call stack or BFS queue
  note: string;
  activeCodeLine: number;
}

export function simulateTreeTraversal(order: 'pre' | 'in' | 'post' | 'level') {
  const byId = new Map(FIXED_BINARY_TREE.map((n) => [n.id, n]));
  const visited: string[] = [];
  const steps: TraversalStep[] = [];

  if (order === 'level') {
    const codeLines = [
      'void LevelOrder(BiTree T) {',
      '  EnQueue(Q, T);',
      '  while (!IsEmpty(Q)) {',
      '    DeQueue(Q, p); visit(p);',
      '    if (p->lchild) EnQueue(Q, p->lchild);',
      '    if (p->rchild) EnQueue(Q, p->rchild);',
      '  }',
      '}',
    ];
    const q: string[] = ['A'];
    while (q.length > 0) {
      const id = q.shift()!;
      const node = byId.get(id)!;
      visited.push(id);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
      steps.push({
        currentId: id,
        visitedIds: [...visited],
        struct: [...q],
        note: `出队访问结点 ${id}，并将其非空左右孩子依次入队。当前队列：[${q.join(', ') || '空'}]。`,
        activeCodeLine: 4,
      });
    }
    return { order, codeLines, steps };
  }

  const codeLines =
    order === 'pre'
      ? ['void PreOrder(BiTree T) {', '  if (T != NULL) {', '    visit(T);             // 根', '    PreOrder(T->lchild);  // 左', '    PreOrder(T->rchild);  // 右', '  }', '}']
      : order === 'in'
        ? ['void InOrder(BiTree T) {', '  if (T != NULL) {', '    InOrder(T->lchild);   // 左', '    visit(T);             // 根', '    InOrder(T->rchild);   // 右', '  }', '}']
        : ['void PostOrder(BiTree T) {', '  if (T != NULL) {', '    PostOrder(T->lchild); // 左', '    PostOrder(T->rchild); // 右', '    visit(T);             // 根', '  }', '}'];

  const stack: string[] = [];
  const dfs = (id?: string) => {
    if (!id) return;
    const node = byId.get(id)!;
    stack.push(id);
    if (order === 'pre') {
      visited.push(id);
      steps.push({ currentId: id, visitedIds: [...visited], struct: [...stack], note: `先序访问根结点 ${id}，递归调用栈：[${stack.join(' → ')}]。`, activeCodeLine: 3 });
    }
    dfs(node.left);
    if (order === 'in') {
      visited.push(id);
      steps.push({ currentId: id, visitedIds: [...visited], struct: [...stack], note: `左子树完成，中序访问 ${id}，调用栈：[${stack.join(' → ')}]。`, activeCodeLine: 4 });
    }
    dfs(node.right);
    if (order === 'post') {
      visited.push(id);
      steps.push({ currentId: id, visitedIds: [...visited], struct: [...stack], note: `左右子树皆完，后序访问 ${id}，调用栈：[${stack.join(' → ')}]。`, activeCodeLine: 5 });
    }
    stack.pop();
  };
  dfs('A');
  return { order, codeLines, steps };
}

export interface ThreadedInfo {
  id: string;
  ltag: 0 | 1;
  rtag: 0 | 1;
  predId: string | null;
  succId: string | null;
}

export function buildInorderThreads(): ThreadedInfo[] {
  const inorder = ['D', 'B', 'E', 'A', 'F', 'C', 'G'];
  const byId = new Map(FIXED_BINARY_TREE.map((n) => [n.id, n]));
  return inorder.map((id, idx) => {
    const node = byId.get(id)!;
    const hasLeft = Boolean(node.left);
    const hasRight = Boolean(node.right);
    return {
      id,
      ltag: hasLeft ? 0 : 1,
      rtag: hasRight ? 0 : 1,
      predId: hasLeft ? null : idx > 0 ? inorder[idx - 1] : null,
      succId: hasRight ? null : idx + 1 < inorder.length ? inorder[idx + 1] : null,
    };
  });
}

export interface HuffNode {
  id: string;
  weight: number;
  label: string;
  isLeaf: boolean;
  left?: string;
  right?: string;
  x: number;
  y: number;
  code: string;
}

export function simulateHuffman(weightsInput: number[]) {
  const weights = weightsInput.filter((w) => Number.isFinite(w) && w > 0).slice(0, 7);
  const ws = weights.length >= 2 ? weights : [2, 3, 5, 7, 11];
  const codeLines = [
    'while (forest.size() > 1) {',
    '  T1 = extractMin(forest); // 最小权值',
    '  T2 = extractMin(forest); // 次小权值',
    '  P = new Node(T1.w + T2.w, T1, T2);',
    '  insert(forest, P);',
    '} // WPL = ∑ (叶子权值 × 路径深度)',
  ];

  interface Internal {
    id: string;
    weight: number;
    label: string;
    isLeaf: boolean;
    left?: Internal;
    right?: Internal;
  }

  let forest: Internal[] = ws.map((w, i) => ({
    id: `L${i}`,
    weight: w,
    label: `${w}`,
    isLeaf: true,
  }));

  const snapshots: { mergedPair: [string, string] | null; newRootId: string | null; note: string; activeCodeLine: number; roots: Internal[] }[] = [
    {
      mergedPair: null,
      newRootId: null,
      note: `初始森林含 ${ws.length} 个带权叶子结点：[${ws.join(', ')}]。每次选最小两棵合并。`,
      activeCodeLine: 1,
      roots: forest.map((n) => ({ ...n })),
    },
  ];

  let nextId = 0;
  let wpl = 0;
  while (forest.length > 1) {
    forest.sort((a, b) => a.weight - b.weight);
    const a = forest.shift()!;
    const b = forest.shift()!;
    const sum = a.weight + b.weight;
    wpl += sum;
    const parent: Internal = {
      id: `I${nextId++}`,
      weight: sum,
      label: `${sum}`,
      isLeaf: false,
      left: a,
      right: b,
    };
    forest.push(parent);
    snapshots.push({
      mergedPair: [a.id, b.id],
      newRootId: parent.id,
      note: `合并最小两结点 ${a.weight} 与 ${b.weight}，生成新父结点 ${sum}（累计非叶权值和 = WPL = ${wpl}）。`,
      activeCodeLine: 4,
      roots: [...forest],
    });
  }

  const root = forest[0];
  const codes: Record<string, string> = {};
  const layoutNodes: HuffNode[] = [];
  let leafX = 0;
  const assignLayout = (node: Internal, depth: number, code: string): { x: number; y: number } => {
    const y = 2.7 - depth * 0.9;
    if (node.isLeaf) {
      const x = leafX++;
      codes[node.id] = code || '0';
      layoutNodes.push({ id: node.id, weight: node.weight, label: node.label, isLeaf: true, x, y, code: codes[node.id] });
      return { x, y };
    }
    const lc = assignLayout(node.left!, depth + 1, code + '0');
    const rc = assignLayout(node.right!, depth + 1, code + '1');
    const x = (lc.x + rc.x) / 2;
    layoutNodes.push({
      id: node.id,
      weight: node.weight,
      label: node.label,
      isLeaf: false,
      left: node.left!.id,
      right: node.right!.id,
      x,
      y,
      code,
    });
    return { x, y };
  };
  assignLayout(root, 0, '');

  // Center X inside [-4.8, 4.8]
  const span = Math.max(1, ws.length - 1);
  const scaleX = Math.min(2.0, 9.2 / span);
  layoutNodes.forEach((n) => {
    n.x = (n.x - span / 2) * scaleX;
  });

  return {
    codeLines,
    wpl,
    codes,
    layoutNodes,
    steps: snapshots.map((s) => ({
      mergedPair: s.mergedPair,
      newRootId: s.newRootId,
      note: s.note,
      activeCodeLine: s.activeCodeLine,
      activeIds: s.roots.map((r) => r.id),
    })),
    leafCount: ws.length,
  };
}

// ============================================================================
// 4. BALANCED TREES (AVL 4 Rotations, Red-Black Tree, B-Tree Split)
// ============================================================================

export interface LayoutTreeNode {
  key: number;
  x: number;
  y: number;
  parentKey: number | null;
  height?: number;
  bf?: number;
  color?: 'R' | 'B';
}

function layoutBinaryGeneric<T extends { key: number; left: T | null; right: T | null }>(
  root: T | null,
  extra: (node: T) => Omit<LayoutTreeNode, 'key' | 'x' | 'y' | 'parentKey'>,
): LayoutTreeNode[] {
  if (!root) return [];
  const res: LayoutTreeNode[] = [];
  let maxDepth = 0;
  const measure = (n: T | null, d: number) => {
    if (!n) return;
    maxDepth = Math.max(maxDepth, d);
    measure(n.left, d + 1);
    measure(n.right, d + 1);
  };
  measure(root, 0);

  const yStep = maxDepth <= 2 ? 1.15 : 0.92;
  const topY = Math.min(2.65, maxDepth * yStep + 0.35);

  const place = (n: T | null, depth: number, minX: number, maxX: number, parentKey: number | null) => {
    if (!n) return;
    const x = (minX + maxX) / 2;
    const y = topY - depth * yStep;
    res.push({ key: n.key, x, y, parentKey, ...extra(n) });
    place(n.left, depth + 1, minX, x, n.key);
    place(n.right, depth + 1, x, maxX, n.key);
  };
  place(root, 0, -5.2, 5.2, null);
  return res;
}

export type AvlRotationType = 'LL' | 'RR' | 'LR' | 'RL' | null;

export interface AvlStep {
  nodes: LayoutTreeNode[];
  insertedKey: number;
  imbalancedKey: number | null;
  rotationType: AvlRotationType;
  note: string;
  activeCodeLine: number;
}

export function simulateAvl(keys: number[]) {
  interface AvlNode {
    key: number;
    h: number;
    left: AvlNode | null;
    right: AvlNode | null;
  }
  const h = (n: AvlNode | null) => n?.h ?? 0;
  const bf = (n: AvlNode | null) => (n ? h(n.left) - h(n.right) : 0);
  const upd = (n: AvlNode) => {
    n.h = Math.max(h(n.left), h(n.right)) + 1;
    return n;
  };
  const rotR = (y: AvlNode): AvlNode => {
    const x = y.left!;
    const t2 = x.right;
    x.right = y;
    y.left = t2;
    upd(y);
    return upd(x);
  };
  const rotL = (x: AvlNode): AvlNode => {
    const y = x.right!;
    const t2 = y.left;
    y.left = x;
    x.right = t2;
    upd(x);
    return upd(y);
  };
  const clone = (n: AvlNode | null): AvlNode | null =>
    n ? { key: n.key, h: n.h, left: clone(n.left), right: clone(n.right) } : null;

  const codeLines = [
    'AVLNode* Insert(AVLNode *T, int key) {',
    '  if (!T) return newNode(key);',
    '  if (key < T->key) T->l = Insert(T->l, key);',
    '  else if (key > T->key) T->r = Insert(T->r, key);',
    '  updateHeight(T); int bal = BF(T); // 左高-右高',
    '  if (bal > 1 && key < T->l->key)  return RightRotate(T); // LL',
    '  if (bal < -1 && key > T->r->key) return LeftRotate(T);  // RR',
    '  if (bal > 1 && key > T->l->key)  { T->l=LRot(T->l); return RRot(T); } // LR',
    '  if (bal < -1 && key < T->r->key) { T->r=RRot(T->r); return LRot(T); } // RL',
    '  return T;',
    '}',
  ];

  const steps: AvlStep[] = [];
  let root: AvlNode | null = null;

  const insertRaw = (n: AvlNode | null, k: number): AvlNode => {
    if (!n) return { key: k, h: 1, left: null, right: null };
    if (k < n.key) n.left = insertRaw(n.left, k);
    else if (k > n.key) n.right = insertRaw(n.right, k);
    return upd(n);
  };

  let lastRot: { type: AvlRotationType; badKey: number } | null = null;
  const insertBal = (n: AvlNode | null, k: number): AvlNode => {
    if (!n) return { key: k, h: 1, left: null, right: null };
    if (k < n.key) n.left = insertBal(n.left, k);
    else if (k > n.key) n.right = insertBal(n.right, k);
    upd(n);
    const bal = bf(n);
    if (bal > 1 && k < n.left!.key) {
      lastRot = { type: 'LL', badKey: n.key };
      return rotR(n);
    }
    if (bal < -1 && k > n.right!.key) {
      lastRot = { type: 'RR', badKey: n.key };
      return rotL(n);
    }
    if (bal > 1 && k > n.left!.key) {
      lastRot = { type: 'LR', badKey: n.key };
      n.left = rotL(n.left!);
      return rotR(n);
    }
    if (bal < -1 && k < n.right!.key) {
      lastRot = { type: 'RL', badKey: n.key };
      n.right = rotR(n.right!);
      return rotL(n);
    }
    return n;
  };

  for (const k of keys) {
    lastRot = null;
    const rawTree = insertRaw(clone(root), k);
    const balancedTree = insertBal(clone(root), k);
    const rotInfo = lastRot as { type: AvlRotationType; badKey: number } | null;

    if (rotInfo !== null) {
      const rType = rotInfo.type;
      const badK = rotInfo.badKey;
      const lineMap = { LL: 6, RR: 7, LR: 8, RL: 9 };
      steps.push({
        nodes: layoutBinaryGeneric(rawTree, (n) => ({ height: n.h, bf: bf(n) })),
        insertedKey: k,
        imbalancedKey: badK,
        rotationType: rType,
        note: `插入 ${k} 后，结点 ${badK} 失衡（|BF|=2）！判定为 ${rType} 型最小不平衡子树，准备旋转！`,
        activeCodeLine: 5,
      });
      steps.push({
        nodes: layoutBinaryGeneric(balancedTree, (n) => ({ height: n.h, bf: bf(n) })),
        insertedKey: k,
        imbalancedKey: null,
        rotationType: rType,
        note: `执行 ${rType} 旋转完成！树恢复平衡，所有结点 |BF| ≤ 1。`,
        activeCodeLine: rType ? lineMap[rType] : 10,
      });
    } else {
      steps.push({
        nodes: layoutBinaryGeneric(balancedTree, (n) => ({ height: n.h, bf: bf(n) })),
        insertedKey: k,
        imbalancedKey: null,
        rotationType: null,
        note: `插入 ${k} 后，整棵树依然保持平衡（所有 |BF| ≤ 1）。`,
        activeCodeLine: 10,
      });
    }
    root = balancedTree;
  }

  return { codeLines, steps };
}

export interface RbStep {
  nodes: LayoutTreeNode[];
  insertedKey: number;
  blackHeight: number;
  rulesOk: { bst: boolean; rootBlack: boolean; noRedRed: boolean; blackPathSame: boolean };
  caseLabel: string;
  note: string;
  activeCodeLine: number;
}

export function simulateRedBlack(keys: number[]) {
  interface RbNode {
    key: number;
    color: 'R' | 'B';
    left: RbNode | null;
    right: RbNode | null;
    parent: RbNode | null;
  }

  const codeLines = [
    'void RBInsertFix(RBNode *&root, RBNode *z) {',
    '  while (z->p && z->p->color == RED) {',
    '    if (uncle(z) && uncle(z)->color == RED) {',
    '      recolor(parent, uncle -> BLACK, gp -> RED);',
    '      z = gp;                  // 叔红：变色上移',
    '    } else {                   // 叔黑/空：旋转+变色',
    '      if (isTriangle(z)) rotate(z->p);',
    '      recolor(p->BLACK, gp->RED); rotate(gp);',
    '    }',
    '  }',
    '  root->color = BLACK;         // 根叶黑！',
    '}',
  ];

  let root: RbNode | null = null;

  const rotLeft = (x: RbNode) => {
    const y = x.right!;
    x.right = y.left;
    if (y.left) y.left.parent = x;
    y.parent = x.parent;
    if (!x.parent) root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  };

  const rotRight = (y: RbNode) => {
    const x = y.left!;
    y.left = x.right;
    if (x.right) x.right.parent = y;
    x.parent = y.parent;
    if (!y.parent) root = x;
    else if (y === y.parent.left) y.parent.left = x;
    else y.parent.right = x;
    x.right = y;
    y.parent = x;
  };

  const checkInvariants = (r: RbNode | null) => {
    if (!r) return { blackHeight: 1, rulesOk: { bst: true, rootBlack: true, noRedRed: true, blackPathSame: true } };
    const rootBlack = r.color === 'B';
    let noRedRed = true;
    let bst = true;
    const validate = (n: RbNode | null, min: number, max: number): number => {
      if (!n) return 1; // NULL black leaf
      if (n.key <= min || n.key >= max) bst = false;
      if (n.color === 'R' && ((n.left && n.left.color === 'R') || (n.right && n.right.color === 'R'))) {
        noRedRed = false;
      }
      const lh = validate(n.left, min, n.key);
      const rh = validate(n.right, n.key, max);
      if (lh === -1 || rh === -1 || lh !== rh) return -1;
      return lh + (n.color === 'B' ? 1 : 0);
    };
    const bh = validate(r, -Infinity, Infinity);
    return {
      blackHeight: bh === -1 ? 0 : bh,
      rulesOk: { bst, rootBlack, noRedRed, blackPathSame: bh !== -1 },
    };
  };

  const steps: RbStep[] = [];

  for (const k of keys) {
    const z: RbNode = { key: k, color: 'R', left: null, right: null, parent: null };
    let y: RbNode | null = null;
    let x = root;
    while (x) {
      y = x;
      if (z.key < x.key) x = x.left;
      else if (z.key > x.key) x = x.right;
      else {
        y = null;
        break;
      }
    }
    if (root && !y) continue;
    z.parent = y;
    if (!y) root = z;
    else if (z.key < y.key) y.left = z;
    else y.right = z;

    let caseLabel = '直接插入';
    let line = 11;
    let note = `插入红结点 ${k}。`;

    // Fixup
    let cur = z;
    while (cur.parent && cur.parent.color === 'R') {
      const gp = cur.parent.parent;
      if (!gp) break;
      if (cur.parent === gp.left) {
        const uncle = gp.right;
        if (uncle && uncle.color === 'R') {
          cur.parent.color = 'B';
          uncle.color = 'B';
          gp.color = 'R';
          cur = gp;
          caseLabel = '叔红 · 变色上移';
          line = 4;
          note = `插入 ${k} 引发红红冲突，叔结点为红 → 父/叔变黑、爷变红并继续向上检查！`;
        } else {
          if (cur === cur.parent.right) {
            cur = cur.parent;
            rotLeft(cur);
            caseLabel = 'LR 叔黑 · 先左后右';
          } else {
            caseLabel = 'LL 叔黑 · 右旋变色';
          }
          cur.parent!.color = 'B';
          gp.color = 'R';
          rotRight(gp);
          line = 8;
          note = `插入 ${k} 触发 ${caseLabel}，旋转并令新根变黑、原爷变红，消除红红冲突！`;
        }
      } else {
        const uncle = gp.left;
        if (uncle && uncle.color === 'R') {
          cur.parent.color = 'B';
          uncle.color = 'B';
          gp.color = 'R';
          cur = gp;
          caseLabel = '叔红 · 变色上移';
          line = 4;
          note = `插入 ${k} 引发红红冲突，叔结点为红 → 父/叔变黑、爷变红并继续向上检查！`;
        } else {
          if (cur === cur.parent.left) {
            cur = cur.parent;
            rotRight(cur);
            caseLabel = 'RL 叔黑 · 先右后左';
          } else {
            caseLabel = 'RR 叔黑 · 左旋变色';
          }
          cur.parent!.color = 'B';
          gp.color = 'R';
          rotLeft(gp);
          line = 8;
          note = `插入 ${k} 触发 ${caseLabel}，旋转并令新根变黑、原爷变红，消除红红冲突！`;
        }
      }
    }
    if (root) root.color = 'B';
    const inv = checkInvariants(root);
    steps.push({
      nodes: layoutBinaryGeneric(root, (n) => ({ color: n.color })),
      insertedKey: k,
      blackHeight: inv.blackHeight,
      rulesOk: inv.rulesOk,
      caseLabel,
      note: `${note} 根强制为黑，当前黑高(含NULL叶) = ${inv.blackHeight}。`,
      activeCodeLine: line,
    });
  }

  return { codeLines, steps };
}

export interface BTreeNodeSnap {
  id: string;
  keys: number[];
  x: number;
  y: number;
  parentId: string | null;
  isOverflow?: boolean;
}

export interface BTreeStep {
  nodes: BTreeNodeSnap[];
  insertedKey: number;
  note: string;
  activeCodeLine: number;
}

export function simulateBTree(keys: number[], order: 3 | 4 = 3) {
  const maxKeys = order - 1;
  const splitIdx = Math.ceil(order / 2) - 1; // 408 convention: 3-order -> 1, 4-order -> 1

  interface BNode {
    id: string;
    keys: number[];
    children: BNode[];
  }

  let uid = 0;
  let root: BNode = { id: `B${uid++}`, keys: [], children: [] };

  const cloneNode = (n: BNode): BNode => ({
    id: n.id,
    keys: [...n.keys],
    children: n.children.map(cloneNode),
  });

  const flatten = (r: BNode): BTreeNodeSnap[] => {
    const out: BTreeNodeSnap[] = [];
    const levels: { node: BNode; parentId: string | null }[][] = [];
    const walk = (n: BNode, depth: number, parentId: string | null) => {
      if (!levels[depth]) levels[depth] = [];
      levels[depth].push({ node: n, parentId });
      n.children.forEach((c) => walk(c, depth + 1, n.id));
    };
    walk(r, 0, null);
    const maxD = levels.length - 1;
    levels.forEach((lvl, d) => {
      const y = (maxD === 0 ? 1.5 : 2.5 - d * 1.25);
      const span = 10.2;
      const step = span / (lvl.length + 1);
      lvl.forEach((item, idx) => {
        out.push({
          id: item.node.id,
          keys: [...item.node.keys],
          x: -span / 2 + step * (idx + 1),
          y,
          parentId: item.parentId,
          isOverflow: item.node.keys.length > maxKeys,
        });
      });
    });
    return out;
  };

  const codeLines = [
    `// ${order} 阶 B 树：单结点关键字 ∈ [${Math.ceil(order / 2) - 1}, ${maxKeys}] (根除外)`,
    'BTreeInsert(root, key) {',
    '  leaf = findLeaf(root, key);',
    '  insertSorted(leaf.keys, key);',
    `  if (leaf.keys.size() == ${order}) { // 满溢分裂！`,
    `    mid = ceil(${order}/2) - 1;       // 中间键索引 = ${splitIdx}`,
    '    promote leaf.keys[mid] to parent;',
    '    split left & right siblings;',
    '  }',
    '}',
  ];

  const steps: BTreeStep[] = [];

  const insertKey = (n: BNode, k: number): { promoted: number; right: BNode } | null => {
    if (n.children.length === 0) {
      let i = 0;
      while (i < n.keys.length && n.keys[i] < k) i++;
      n.keys.splice(i, 0, k);
    } else {
      let i = 0;
      while (i < n.keys.length && k > n.keys[i]) i++;
      const res = insertKey(n.children[i], k);
      if (res) {
        n.keys.splice(i, 0, res.promoted);
        n.children.splice(i + 1, 0, res.right);
      }
    }
    if (n.keys.length > maxKeys) {
      const promoted = n.keys[splitIdx];
      const leftKeys = n.keys.slice(0, splitIdx);
      const rightKeys = n.keys.slice(splitIdx + 1);
      const leftChildren = n.children.length > 0 ? n.children.slice(0, splitIdx + 1) : [];
      const rightChildren = n.children.length > 0 ? n.children.slice(splitIdx + 1) : [];
      n.keys = leftKeys;
      n.children = leftChildren;
      const rightNode: BNode = { id: `B${uid++}`, keys: rightKeys, children: rightChildren };
      return { promoted, right: rightNode };
    }
    return null;
  };

  for (const k of keys) {
    // Snapshot raw pre-split insert only when splitting would occur
    const raw = cloneNode(root);
    const addRaw = (n: BNode) => {
      if (n.children.length === 0) {
        let i = 0;
        while (i < n.keys.length && n.keys[i] < k) i++;
        n.keys.splice(i, 0, k);
        return n.keys.length > maxKeys;
      }
      let i = 0;
      while (i < n.keys.length && k > n.keys[i]) i++;
      return addRaw(n.children[i]);
    };
    const willSplit = addRaw(raw);

    if (willSplit) {
      steps.push({
        nodes: flatten(raw),
        insertedKey: k,
        note: `插入关键字 ${k} 后，叶子结点关键字数达到 ${order}（超过上限 ${maxKeys}），触发红框满溢！`,
        activeCodeLine: 5,
      });
    }

    const split = insertKey(root, k);
    if (split) {
      root = { id: `B${uid++}`, keys: [split.promoted], children: [root, split.right] };
      steps.push({
        nodes: flatten(root),
        insertedKey: k,
        note: `分裂完成！中间关键字 ${split.promoted} 上移晋升为新根，树高 +1（所有叶子仍处于同一层！）。`,
        activeCodeLine: 7,
      });
    } else if (willSplit) {
      steps.push({
        nodes: flatten(root),
        insertedKey: k,
        note: `分裂完成！中间关键字上移至父结点，所有结点关键字数均符合 [${Math.ceil(order / 2) - 1}, ${maxKeys}]。`,
        activeCodeLine: 8,
      });
    } else {
      steps.push({
        nodes: flatten(root),
        insertedKey: k,
        note: `关键字 ${k} 有序插入叶子槽位，未超出上限 ${maxKeys}。`,
        activeCodeLine: 4,
      });
    }
  }

  return { codeLines, steps };
}

// ============================================================================
// 5. GRAPH ALGORITHMS (BFS / DFS / Prim / Kruskal / Dijkstra / Floyd / Topo / AOE)
// ============================================================================

export type GraphAlgoId = 'bfs' | 'dfs' | 'prim' | 'kruskal' | 'dijkstra' | 'floyd' | 'topo' | 'aoe';

export interface GraphVertex {
  id: number;
  label: string;
  x: number;
  z: number;
}

export interface GraphEdge {
  id: string;
  u: number;
  v: number;
  w: number;
}

export const DEFAULT_UNDIRECTED_GRAPH: { vertices: GraphVertex[]; edges: GraphEdge[] } = {
  vertices: [
    { id: 0, label: 'V0', x: -4.4, z: 0.0 },
    { id: 1, label: 'V1', x: -1.6, z: -2.1 },
    { id: 2, label: 'V2', x: -1.6, z: 2.1 },
    { id: 3, label: 'V3', x: 1.6, z: -2.1 },
    { id: 4, label: 'V4', x: 1.6, z: 2.1 },
    { id: 5, label: 'V5', x: 4.4, z: 0.0 },
  ],
  edges: [
    { id: 'e01', u: 0, v: 1, w: 4 },
    { id: 'e02', u: 0, v: 2, w: 2 },
    { id: 'e12', u: 1, v: 2, w: 1 },
    { id: 'e13', u: 1, v: 3, w: 5 },
    { id: 'e23', u: 2, v: 3, w: 8 },
    { id: 'e24', u: 2, v: 4, w: 10 },
    { id: 'e34', u: 3, v: 4, w: 2 },
    { id: 'e35', u: 3, v: 5, w: 6 },
    { id: 'e45', u: 4, v: 5, w: 3 },
  ],
};

export const DEFAULT_AOE_DAG: { vertices: GraphVertex[]; edges: GraphEdge[] } = {
  vertices: [
    { id: 0, label: 'V0', x: -4.6, z: 0.0 },
    { id: 1, label: 'V1', x: -1.8, z: -2.0 },
    { id: 2, label: 'V2', x: -1.8, z: 2.0 },
    { id: 3, label: 'V3', x: 1.4, z: -1.6 },
    { id: 4, label: 'V4', x: 1.4, z: 1.9 },
    { id: 5, label: 'V5', x: 4.6, z: 0.0 },
  ],
  edges: [
    { id: 'a01', u: 0, v: 1, w: 3 },
    { id: 'a02', u: 0, v: 2, w: 2 },
    { id: 'a13', u: 1, v: 3, w: 4 },
    { id: 'a14', u: 1, v: 4, w: 3 },
    { id: 'a23', u: 2, v: 3, w: 2 },
    { id: 'a24', u: 2, v: 4, w: 5 },
    { id: 'a35', u: 3, v: 5, w: 3 },
    { id: 'a45', u: 4, v: 5, w: 2 },
  ],
};

export interface GraphStep {
  activeVertex?: number;
  visitedVertices: number[];
  activeEdges: string[];
  treeOrPathEdges: string[];
  dist?: number[];
  path?: number[];
  queueOrStack?: number[];
  mstWeight?: number;
  note: string;
  activeCodeLine: number;
}

export interface GraphSimResult {
  vertices: GraphVertex[];
  edges: GraphEdge[];
  directed: boolean;
  codeLines: string[];
  steps: GraphStep[];
  aoeSummary?: { ve: number[]; vl: number[]; criticalEdgeIds: string[]; projectDuration: number };
  floydMatrixHistory?: number[][][];
}

export function simulateGraphAlgo(algo: GraphAlgoId, startVertex = 0): GraphSimResult {
  const directed = algo === 'topo' || algo === 'aoe';
  const graph = directed ? DEFAULT_AOE_DAG : DEFAULT_UNDIRECTED_GRAPH;
  const n = graph.vertices.length;
  const INF = 999;

  const adj: { to: number; w: number; id: string }[][] = Array.from({ length: n }, () => []);
  graph.edges.forEach((e) => {
    adj[e.u].push({ to: e.v, w: e.w, id: e.id });
    if (!directed) adj[e.v].push({ to: e.u, w: e.w, id: e.id });
  });
  adj.forEach((list) => list.sort((a, b) => a.to - b.to));

  const steps: GraphStep[] = [];

  if (algo === 'bfs') {
    const codeLines = [
      'void BFS(Graph G, int v) {',
      '  visit(v); visited[v] = true; EnQueue(Q, v);',
      '  while (!IsEmpty(Q)) {',
      '    DeQueue(Q, v);',
      '    for (w = FirstNeighbor(v); w>=0; w=Next(v,w))',
      '      if (!visited[w]) { visit(w); EnQueue(Q, w); }',
      '  }',
      '}',
    ];
    const vis = new Set<number>([startVertex]);
    const treeEdges: string[] = [];
    const q = [startVertex];
    steps.push({ activeVertex: startVertex, visitedVertices: [...vis], activeEdges: [], treeOrPathEdges: [], queueOrStack: [...q], note: `从 V${startVertex} 出发，标记已访问并入队。`, activeCodeLine: 2 });
    while (q.length > 0) {
      const u = q.shift()!;
      for (const e of adj[u]) {
        if (!vis.has(e.to)) {
          vis.add(e.to);
          q.push(e.to);
          treeEdges.push(e.id);
          steps.push({ activeVertex: e.to, visitedVertices: [...vis], activeEdges: [e.id], treeOrPathEdges: [...treeEdges], queueOrStack: [...q], note: `队首 V${u} 拓展邻接点 V${e.to}（入队），当前队列：[${q.map((x) => `V${x}`).join(', ')}]。`, activeCodeLine: 6 });
        }
      }
    }
    return { ...graph, directed, codeLines, steps };
  }

  if (algo === 'dfs') {
    const codeLines = [
      'void DFS(Graph G, int v) {',
      '  visit(v); visited[v] = true;',
      '  for (w = FirstNeighbor(v); w>=0; w=Next(v,w))',
      '    if (!visited[w]) DFS(G, w);',
      '} // 借助递归栈一路深潜到底再回溯',
    ];
    const vis = new Set<number>();
    const treeEdges: string[] = [];
    const stack: number[] = [];
    const dfs = (u: number) => {
      vis.add(u);
      stack.push(u);
      steps.push({ activeVertex: u, visitedVertices: [...vis], activeEdges: treeEdges.slice(-1), treeOrPathEdges: [...treeEdges], queueOrStack: [...stack], note: `深潜访问 V${u}，递归栈：[${stack.map((x) => `V${x}`).join(' → ')}]。`, activeCodeLine: 2 });
      for (const e of adj[u]) {
        if (!vis.has(e.to)) {
          treeEdges.push(e.id);
          dfs(e.to);
        }
      }
      stack.pop();
    };
    dfs(startVertex);
    return { ...graph, directed, codeLines, steps };
  }

  if (algo === 'prim') {
    const codeLines = [
      '// Prim 最小生成树（加点法，适合稠密图 O(|V|²)）',
      'isJoin[start] = true;',
      'for (i = 1; i < |V|; i++) {',
      '  选跨集合权值最小的边 (u ∈ MST, v ∉ MST);',
      '  isJoin[v] = true; totalW += w(u, v);',
      '}',
    ];
    const inMst = new Set<number>([startVertex]);
    const mstEdges: string[] = [];
    let totalW = 0;
    steps.push({ activeVertex: startVertex, visitedVertices: [...inMst], activeEdges: [], treeOrPathEdges: [], mstWeight: 0, note: `Prim 初始化：将起点 V${startVertex} 加入生成树集合。`, activeCodeLine: 2 });
    while (inMst.size < n) {
      let best: { u: number; v: number; w: number; id: string } | null = null;
      for (const e of graph.edges) {
        const uIn = inMst.has(e.u);
        const vIn = inMst.has(e.v);
        if (uIn !== vIn && (!best || e.w < best.w)) {
          best = { u: uIn ? e.u : e.v, v: uIn ? e.v : e.u, w: e.w, id: e.id };
        }
      }
      if (!best) break;
      inMst.add(best.v);
      mstEdges.push(best.id);
      totalW += best.w;
      steps.push({
        activeVertex: best.v,
        visitedVertices: [...inMst],
        activeEdges: [best.id],
        treeOrPathEdges: [...mstEdges],
        mstWeight: totalW,
        note: `选跨集合最小边 (V${best.u}, V${best.v}) 权=${best.w}，将 V${best.v} 并入 MST，总权值=${totalW}。`,
        activeCodeLine: 5,
      });
    }
    return { ...graph, directed, codeLines, steps };
  }

  if (algo === 'kruskal') {
    const codeLines = [
      '// Kruskal 最小生成树（加边法，适合稀疏图 O(|E|log|E|)）',
      '将全部边按权值从小到大排序;',
      'for (each edge (u, v, w)) {',
      '  if (Find(u) != Find(v)) {  // 并查集判不构成环',
      '    Union(u, v); addEdge(u, v); totalW += w;',
      '  }',
      '}',
    ];
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const sorted = [...graph.edges].sort((a, b) => a.w - b.w);
    const mstEdges: string[] = [];
    const vis = new Set<number>();
    let totalW = 0;

    for (const e of sorted) {
      const ru = find(e.u);
      const rv = find(e.v);
      if (ru !== rv) {
        parent[ru] = rv;
        mstEdges.push(e.id);
        vis.add(e.u);
        vis.add(e.v);
        totalW += e.w;
        steps.push({
          activeVertex: e.v,
          visitedVertices: [...vis],
          activeEdges: [e.id],
          treeOrPathEdges: [...mstEdges],
          mstWeight: totalW,
          note: `选取最短边 (V${e.u}, V${e.v}) 权=${e.w}，并查集确认不成环，加入 MST！总权值=${totalW}。`,
          activeCodeLine: 5,
        });
      } else {
        steps.push({
          visitedVertices: [...vis],
          activeEdges: [e.id],
          treeOrPathEdges: [...mstEdges],
          mstWeight: totalW,
          note: `跳过边 (V${e.u}, V${e.v}) 权=${e.w}：两端已属同一连通分量，加入会成环！`,
          activeCodeLine: 4,
        });
      }
      if (mstEdges.length === n - 1) break;
    }
    return { ...graph, directed, codeLines, steps };
  }

  if (algo === 'dijkstra') {
    const codeLines = [
      'dist[start] = 0; // 其余 ∞，path[] = -1',
      'for (i = 0; i < |V|; i++) {',
      '  u = 未确定集合中 dist[u] 最小的顶点;',
      '  final[u] = true;',
      '  for (each edge u->v with weight w)',
      '    if (!final[v] && dist[u]+w < dist[v])',
      '      { dist[v] = dist[u]+w; path[v] = u; }',
      '}',
    ];
    const dist = new Array(n).fill(INF);
    const path = new Array(n).fill(-1);
    const finalSet = new Set<number>();
    const edgeByPair = (a: number, b: number) =>
      graph.edges.find((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a))?.id;
    dist[startVertex] = 0;

    steps.push({
      activeVertex: startVertex,
      visitedVertices: [],
      activeEdges: [],
      treeOrPathEdges: [],
      dist: [...dist],
      path: [...path],
      note: `初始化：源点 dist[V${startVertex}]=0，其余全部设为 ∞。`,
      activeCodeLine: 1,
    });

    for (let iter = 0; iter < n; iter++) {
      let u = -1;
      for (let i = 0; i < n; i++) {
        if (!finalSet.has(i) && (u === -1 || dist[i] < dist[u])) u = i;
      }
      if (u === -1 || dist[u] >= INF) break;
      finalSet.add(u);
      const treeEdges: string[] = [];
      finalSet.forEach((v) => {
        if (path[v] !== -1) {
          const eid = edgeByPair(path[v], v);
          if (eid) treeEdges.push(eid);
        }
      });
      const relaxed: string[] = [];
      for (const e of adj[u]) {
        if (!finalSet.has(e.to) && dist[u] + e.w < dist[e.to]) {
          dist[e.to] = dist[u] + e.w;
          path[e.to] = u;
          relaxed.push(`V${e.to}=${dist[e.to]}`);
        }
      }
      steps.push({
        activeVertex: u,
        visitedVertices: [...finalSet],
        activeEdges: treeEdges.slice(-1),
        treeOrPathEdges: treeEdges,
        dist: [...dist],
        path: [...path],
        note: `锁定最小未定顶点 V${u}（最短路=${dist[u]}）。${relaxed.length ? `松弛更新：${relaxed.join(', ')}` : '无更短邻居可松弛。'}`,
        activeCodeLine: 7,
      });
    }
    return { ...graph, directed, codeLines, steps };
  }

  if (algo === 'floyd') {
    const codeLines = [
      'for (int k = 0; k < n; k++)        // 中转顶点 k',
      '  for (int i = 0; i < n; i++)',
      '    for (int j = 0; j < n; j++)',
      '      if (A[i][j] > A[i][k] + A[k][j])',
      '        A[i][j] = A[i][k] + A[k][j];',
    ];
    const mat: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)),
    );
    graph.edges.forEach((e) => {
      mat[e.u][e.v] = e.w;
      mat[e.v][e.u] = e.w;
    });
    const history: number[][][] = [mat.map((r) => [...r])];
    steps.push({
      visitedVertices: [],
      activeEdges: [],
      treeOrPathEdges: [],
      note: '初始矩阵 A⁽⁻¹⁾：直接相连填边权，不相连填 ∞。',
      activeCodeLine: 1,
    });
    for (let k = 0; k < n; k++) {
      let updated = 0;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (mat[i][k] + mat[k][j] < mat[i][j]) {
            mat[i][j] = mat[i][k] + mat[k][j];
            updated++;
          }
        }
      }
      history.push(mat.map((r) => [...r]));
      steps.push({
        activeVertex: k,
        visitedVertices: Array.from({ length: k + 1 }, (_, t) => t),
        activeEdges: adj[k].map((e) => e.id),
        treeOrPathEdges: adj[k].map((e) => e.id),
        note: `以 V${k} 作为中转点松弛全部顶点对，本次更新 ${updated / 2} 对无向最短距离！`,
        activeCodeLine: 5,
      });
    }
    return { ...graph, directed, codeLines, steps, floydMatrixHistory: history };
  }

  // Topo & AOE on DEFAULT_AOE_DAG
  const indeg = new Array(n).fill(0);
  graph.edges.forEach((e) => indeg[e.v]++);
  const topoOrder: number[] = [];
  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);

  if (algo === 'topo') {
    const codeLines = [
      'bool TopologicalSort(Graph G) {',
      '  把所有入度为 0 的顶点入队;',
      '  while (!IsEmpty(Q)) {',
      '    DeQueue(Q, v); print(v);',
      '    for (v -> w) if (--indeg[w] == 0) EnQueue(Q, w);',
      '  }',
      '  return count == |V|; // 判有无环！(2024 Q41)',
      '}',
    ];
    const indegCur = [...indeg];
    const vis: number[] = [];
    const outEdges: string[] = [];
    while (q.length > 0) {
      const u = q.shift()!;
      vis.push(u);
      topoOrder.push(u);
      const freed: string[] = [];
      for (const e of adj[u]) {
        outEdges.push(e.id);
        indegCur[e.to]--;
        if (indegCur[e.to] === 0) {
          q.push(e.to);
          freed.push(`V${e.to}`);
        }
      }
      steps.push({
        activeVertex: u,
        visitedVertices: [...vis],
        activeEdges: adj[u].map((e) => e.id),
        treeOrPathEdges: [...outEdges],
        queueOrStack: [...q],
        note: `输出顶点 V${u}（入度为 0），删去其出边。${freed.length ? `新入队：${freed.join(', ')}` : '无新入度为 0 顶点。'}${q.length > 1 ? '（⚠ 队列多于 1 点，拓扑序列不唯一！）' : ''}`,
        activeCodeLine: 5,
      });
    }
    return { ...graph, directed, codeLines, steps };
  }

  // AOE Critical Path
  const codeLines = [
    '// AOE 关键路径（2024/2023 高频大题）',
    '按拓扑序求事件最早发生时间 ve[v] = max(ve[u] + w);',
    '按逆拓扑序求最迟发生时间 vl[u] = min(vl[v] - w);',
    '活动最早 e(a) = ve[u], 最迟 l(a) = vl[v] - w;',
    '凡满足 e(a) == l(a)（余量 0）的活动即为关键活动！',
  ];
  const indeg2 = [...indeg];
  const q2 = [...q];
  while (q2.length > 0) {
    const u = q2.shift()!;
    topoOrder.push(u);
    for (const e of adj[u]) {
      indeg2[e.to]--;
      if (indeg2[e.to] === 0) q2.push(e.to);
    }
  }
  const ve = new Array(n).fill(0);
  for (const u of topoOrder) {
    for (const e of adj[u]) {
      ve[e.to] = Math.max(ve[e.to], ve[u] + e.w);
    }
  }
  const projectDuration = Math.max(...ve);
  const vl = new Array(n).fill(projectDuration);
  for (let idx = topoOrder.length - 1; idx >= 0; idx--) {
    const u = topoOrder[idx];
    for (const e of adj[u]) {
      vl[u] = Math.min(vl[u], vl[e.to] - e.w);
    }
  }
  const criticalEdgeIds = graph.edges
    .filter((e) => ve[e.u] === vl[e.v] - e.w)
    .map((e) => e.id);

  steps.push({
    activeVertex: 0,
    visitedVertices: topoOrder.slice(0, 3),
    activeEdges: [],
    treeOrPathEdges: [],
    dist: [...ve],
    note: `正推拓扑序求出最早发生时间 ve = [${ve.join(', ')}]，总工期 = ${projectDuration}。`,
    activeCodeLine: 2,
  });
  steps.push({
    activeVertex: n - 1,
    visitedVertices: [...topoOrder],
    activeEdges: [],
    treeOrPathEdges: [],
    dist: [...vl],
    note: `逆推逆拓扑序求出最迟发生时间 vl = [${vl.join(', ')}]。`,
    activeCodeLine: 3,
  });
  steps.push({
    activeVertex: n - 1,
    visitedVertices: topoOrder.filter((v) => ve[v] === vl[v]),
    activeEdges: [...criticalEdgeIds],
    treeOrPathEdges: [...criticalEdgeIds],
    dist: [...ve],
    note: `找出全部 e == l（时间余量=0）的关键活动：${criticalEdgeIds.length} 条红色高亮边！仅缩短全部关键路径才可缩短总工期 ${projectDuration}。`,
    activeCodeLine: 5,
  });

  return {
    ...graph,
    directed,
    codeLines,
    steps,
    aoeSummary: { ve, vl, criticalEdgeIds, projectDuration },
  };
}

// ============================================================================
// 6. BINARY SEARCH DECISION TREE & HASH TABLE (408 Exact ASL_fail rule!)
// ============================================================================

export interface BstDecisionNode {
  val: number;
  idx: number;
  depth: number; // 1-based compare count
  x: number;
  y: number;
  parentIdx: number | null;
}

export function buildBinarySearchTree(sortedArr: number[], midMode: 'floor' | 'ceil' = 'floor') {
  const arr = sortedArr.length > 0 ? [...sortedArr].sort((a, b) => a - b).slice(0, 11) : [7, 10, 13, 16, 19, 29, 32, 33, 37, 41, 43];
  const nodes: BstDecisionNode[] = [];
  let sumSuccess = 0;
  let sumFail = 0;
  let failCount = 0;

  const build = (lo: number, hi: number, depth: number, minX: number, maxX: number, parentIdx: number | null) => {
    if (lo > hi) {
      failCount++;
      sumFail += depth - 1; // 408 convention: comparisons against internal nodes only!
      return;
    }
    const mid = midMode === 'floor' ? Math.floor((lo + hi) / 2) : Math.ceil((lo + hi) / 2);
    const x = (minX + maxX) / 2;
    const y = 2.65 - (depth - 1) * 0.92;
    nodes.push({ val: arr[mid], idx: mid, depth, x, y, parentIdx });
    sumSuccess += depth;
    build(lo, mid - 1, depth + 1, minX, x, mid);
    build(mid + 1, hi, depth + 1, x, maxX, mid);
  };
  build(0, arr.length - 1, 1, -5.4, 5.4, null);

  return {
    arr,
    nodes,
    aslSuccess: sumSuccess / arr.length,
    aslFail: sumFail / failCount,
    failCount,
    sumSuccess,
    sumFail,
  };
}

export type HashMethod = 'linear' | 'quadratic' | 'chaining';

export interface HashProbeInfo {
  key: number;
  initAddr: number;
  finalAddr: number;
  probes: number;
  path: number[];
}

export function simulateHashTable(
  keys: number[],
  tableSize: number,
  modP: number,
  method: HashMethod,
) {
  const m = Math.max(5, Math.min(13, Math.round(tableSize)));
  const p = Math.max(3, Math.min(m, Math.round(modP)));
  const ks = keys.filter((k) => Number.isFinite(k));

  const slots: (number | null)[] = new Array(m).fill(null);
  const chains: number[][] = Array.from({ length: m }, () => []);
  const probesPerKey: HashProbeInfo[] = [];
  let collisions = 0;

  if (method === 'chaining') {
    for (const k of ks) {
      const addr = ((k % p) + p) % p;
      chains[addr].push(k);
      const probes = chains[addr].length;
      if (probes > 1) collisions++;
      probesPerKey.push({ key: k, initAddr: addr, finalAddr: addr, probes, path: [addr] });
    }
    const totalSuccess = probesPerKey.reduce((a, b) => a + b.probes, 0);
    // 408 textbook convention for chaining ASL_fail (counting key comparisons, not NULL): sum(len)/p
    const failProbesByAddr = Array.from({ length: p }, (_, a) => chains[a].length);
    const totalFail = failProbesByAddr.reduce((a, b) => a + b, 0);
    return {
      m,
      p,
      method,
      slots,
      chains,
      probesPerKey,
      aslSuccess: ks.length > 0 ? totalSuccess / ks.length : 0,
      aslFail: totalFail / p,
      failProbesByAddr,
      failDenominator: p,
      loadFactor: ks.length / m,
      collisions,
    };
  }

  // Open addressing: linear or quadratic (+1^2, -1^2, +2^2, -2^2...)
  const nextAddr = (base: number, step: number) => {
    if (method === 'linear') return (base + step) % m;
    const mag = Math.ceil(step / 2);
    const sign = step % 2 === 1 ? 1 : -1;
    return (((base + sign * mag * mag) % m) + m) % m;
  };

  for (const k of ks) {
    const init = ((k % p) + p) % p;
    const path: number[] = [];
    let placed = -1;
    for (let step = 0; step < m * 2; step++) {
      const a = step === 0 ? init : nextAddr(init, step);
      path.push(a);
      if (slots[a] === null) {
        slots[a] = k;
        placed = a;
        break;
      }
    }
    if (path.length > 1) collisions++;
    probesPerKey.push({ key: k, initAddr: init, finalAddr: placed, probes: path.length, path });
  }

  // CRITICAL 408 RULE: ASL_fail averages over hash function range 0 .. p-1 (NOT m!)
  const failProbesByAddr: number[] = [];
  for (let addr = 0; addr < p; addr++) {
    let cnt = 0;
    for (let step = 0; step <= m * 2; step++) {
      const a = step === 0 ? addr : nextAddr(addr, step);
      cnt++;
      if (slots[a] === null) break;
    }
    failProbesByAddr.push(cnt);
  }
  const totalSuccess = probesPerKey.reduce((a, b) => a + b.probes, 0);
  const totalFail = failProbesByAddr.reduce((a, b) => a + b, 0);

  return {
    m,
    p,
    method,
    slots,
    chains,
    probesPerKey,
    aslSuccess: ks.length > 0 ? totalSuccess / ks.length : 0,
    aslFail: totalFail / p,
    failProbesByAddr,
    failDenominator: p,
    loadFactor: ks.length / m,
    collisions,
  };
}

// ============================================================================
// 7. 8+ INTERNAL SORTING ALGORITHMS & EXTERNAL OPTIMAL MERGE TREE
// ============================================================================

export type SortAlgoId =
  | 'insertion'
  | 'binary_insertion'
  | 'shell'
  | 'bubble'
  | 'quick'
  | 'selection'
  | 'heap'
  | 'merge'
  | 'radix';

export interface SortStep {
  arr: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivot?: number;
  low?: number;
  high?: number;
  heapSize?: number; // for heap sort dual tree view!
  note: string;
  activeCodeLine: number;
}

export interface SortMeta {
  name: string;
  avgTime: string;
  worstTime: string;
  space: string;
  stable: boolean;
  passGuarantee: string;
}

export const SORT_META: Record<SortAlgoId, SortMeta> = {
  insertion: { name: '直接插入排序', avgTime: 'O(n²)', worstTime: 'O(n²)', space: 'O(1)', stable: true, passGuarantee: '前 i+1 个局部有序（不保证最终位置）' },
  binary_insertion: { name: '折半插入排序', avgTime: 'O(n²)', worstTime: 'O(n²)', space: 'O(1)', stable: true, passGuarantee: '比较降为 O(nlogn)，移动仍为 O(n²)' },
  shell: { name: '希尔排序', avgTime: 'O(n^1.3)', worstTime: 'O(n²)', space: 'O(1)', stable: false, passGuarantee: '增量 dk 子表各自有序（仅适合顺序存储）' },
  bubble: { name: '冒泡排序', avgTime: 'O(n²)', worstTime: 'O(n²)', space: 'O(1)', stable: true, passGuarantee: '每趟至少 1 个最值归位到最终位置！' },
  quick: { name: '快速排序', avgTime: 'O(nlogn)', worstTime: 'O(n²)', space: 'O(logn)', stable: false, passGuarantee: '每趟至少 1 个枢轴 pivot 到达最终位置！' },
  selection: { name: '简单选择排序', avgTime: 'O(n²)', worstTime: 'O(n²)', space: 'O(1)', stable: false, passGuarantee: '每趟确定 1 个最小值最终位置，比较次数恒定' },
  heap: { name: '堆排序（大根堆）', avgTime: 'O(nlogn)', worstTime: 'O(nlogn)', space: 'O(1)', stable: false, passGuarantee: '每趟将堆顶最大值换到末尾最终位置！（Top-K 神器）' },
  merge: { name: '二路归并排序', avgTime: 'O(nlogn)', worstTime: 'O(nlogn)', space: 'O(n)', stable: true, passGuarantee: '性能不受初始序列影响，外排核心算法' },
  radix: { name: '基数排序 (LSD)', avgTime: 'O(d(n+r))', worstTime: 'O(d(n+r))', space: 'O(r)', stable: true, passGuarantee: '不基于关键字比较！按低位→高位分配收集' },
};

export function simulateSort(algo: SortAlgoId, initArr: number[]) {
  const a = initArr.length > 0 ? initArr.slice(0, 10) : [49, 38, 65, 97, 76, 13, 27, 49];
  const n = a.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const snap = (s: Omit<SortStep, 'arr'>) => {
    steps.push({ arr: [...a], ...s });
  };

  let codeLines: string[] = [];

  if (algo === 'insertion') {
    codeLines = [
      'for (int i = 1; i < n; i++) {',
      '  int temp = A[i], j = i - 1;',
      '  while (j >= 0 && A[j] > temp) {',
      '    A[j + 1] = A[j]; j--;',
      '  }',
      '  A[j + 1] = temp;',
      '}',
    ];
    for (let i = 1; i < n; i++) {
      const temp = a[i];
      let j = i - 1;
      snap({ comparing: [i], swapping: [], sorted: Array.from({ length: i }, (_, k) => k), note: `取待插元素 A[${i}] = ${temp}，向前寻找插入位置。`, activeCodeLine: 2 });
      while (j >= 0 && a[j] > temp) {
        comparisons++;
        a[j + 1] = a[j];
        swaps++;
        snap({ comparing: [j], swapping: [j + 1], sorted: [], note: `${a[j]} > ${temp}，向右后移一格。`, activeCodeLine: 4 });
        j--;
      }
      if (j >= 0) comparisons++;
      a[j + 1] = temp;
      snap({ comparing: [], swapping: [j + 1], sorted: Array.from({ length: i + 1 }, (_, k) => k), note: `将 ${temp} 插入下标 ${j + 1}，前 ${i + 1} 个元素局部有序。`, activeCodeLine: 6 });
    }
  } else if (algo === 'binary_insertion') {
    codeLines = [
      'for (int i = 1; i < n; i++) {',
      '  int temp = A[i], low = 0, high = i - 1;',
      '  while (low <= high) {',
      '    mid = (low + high) / 2;',
      '    if (A[mid] > temp) high = mid - 1; else low = mid + 1;',
      '  }',
      '  for (j = i - 1; j >= low; j--) A[j + 1] = A[j];',
      '  A[low] = temp;',
      '}',
    ];
    for (let i = 1; i < n; i++) {
      const temp = a[i];
      let low = 0;
      let high = i - 1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        comparisons++;
        snap({ comparing: [mid, i], swapping: [], sorted: [], low, high, note: `折半查找 ${temp} 插入位：mid=${mid} (${a[mid]})。`, activeCodeLine: 5 });
        if (a[mid] > temp) high = mid - 1;
        else low = mid + 1;
      }
      for (let j = i - 1; j >= low; j--) {
        a[j + 1] = a[j];
        swaps++;
      }
      a[low] = temp;
      snap({ comparing: [], swapping: [low], sorted: Array.from({ length: i + 1 }, (_, k) => k), note: `整体右移并将 ${temp} 插入下标 ${low}。`, activeCodeLine: 8 });
    }
  } else if (algo === 'shell') {
    codeLines = [
      'for (int d = n / 2; d >= 1; d /= 2) {',
      '  for (int i = d; i < n; i++) {',
      '    temp = A[i]; j = i - d;',
      '    while (j >= 0 && A[j] > temp) { A[j+d]=A[j]; j-=d; }',
      '    A[j + d] = temp;',
      '  }',
      '}',
    ];
    for (let d = Math.floor(n / 2); d >= 1; d = Math.floor(d / 2)) {
      for (let i = d; i < n; i++) {
        const temp = a[i];
        let j = i - d;
        while (j >= 0 && a[j] > temp) {
          comparisons++;
          a[j + d] = a[j];
          swaps++;
          snap({ comparing: [j, j + d], swapping: [j + d], sorted: [], note: `增量 d=${d} 分组插入：${a[j]} > ${temp}，跨步后移。`, activeCodeLine: 4 });
          j -= d;
        }
        a[j + d] = temp;
      }
      snap({ comparing: [], swapping: [], sorted: d === 1 ? Array.from({ length: n }, (_, k) => k) : [], note: `增量 d=${d} 一趟完成，各子序列已基本有序！`, activeCodeLine: 1 });
    }
  } else if (algo === 'bubble') {
    codeLines = [
      'for (int i = 0; i < n - 1; i++) {',
      '  bool flag = false;',
      '  for (int j = n - 1; j > i; j--) {',
      '    if (A[j - 1] > A[j]) { swap(A[j-1], A[j]); flag=true; }',
      '  }',
      '  if (!flag) return; // 提前有序终止！',
      '}',
    ];
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = n - 1; j > i; j--) {
        comparisons++;
        if (a[j - 1] > a[j]) {
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          swaps++;
          swapped = true;
          snap({ comparing: [j - 1, j], swapping: [j - 1, j], sorted: Array.from({ length: i }, (_, k) => k), note: `逆序交换 A[${j - 1}] 与 A[${j}]。`, activeCodeLine: 4 });
        }
      }
      snap({ comparing: [], swapping: [], sorted: Array.from({ length: i + 1 }, (_, k) => k), note: `第 ${i + 1} 趟完成，最小值 ${a[i]} 冒至最终位置 [${i}]！`, activeCodeLine: 6 });
      if (!swapped) break;
    }
  } else if (algo === 'quick') {
    codeLines = [
      'int Partition(int A[], int low, int high) {',
      '  int pivot = A[low];',
      '  while (low < high) {',
      '    while (low<high && A[high]>=pivot) --high;',
      '    A[low] = A[high];',
      '    while (low<high && A[low]<=pivot) ++low;',
      '    A[high] = A[low];',
      '  }',
      '  A[low] = pivot; return low;',
      '}',
    ];
    const sorted = new Set<number>();
    const qsort = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        sorted.add(lo);
        return;
      }
      let low = lo;
      let high = hi;
      const pivot = a[low];
      snap({ comparing: [], swapping: [], sorted: [...sorted], pivot: low, low, high, note: `划分 [${lo}..${hi}]，选取枢轴 pivot = A[${lo}] = ${pivot}。`, activeCodeLine: 2 });
      while (low < high) {
        while (low < high && a[high] >= pivot) {
          comparisons++;
          high--;
        }
        a[low] = a[high];
        swaps++;
        snap({ comparing: [high], swapping: [low], sorted: [...sorted], pivot: low, low, high, note: `right→left 找到 <${pivot} 的 ${a[low]}，填入 low=[${low}]。`, activeCodeLine: 5 });
        while (low < high && a[low] <= pivot) {
          comparisons++;
          low++;
        }
        a[high] = a[low];
        swaps++;
        snap({ comparing: [low], swapping: [high], sorted: [...sorted], pivot: high, low, high, note: `left→right 找到 >${pivot} 的 ${a[high]}，填入 high=[${high}]。`, activeCodeLine: 7 });
      }
      a[low] = pivot;
      sorted.add(low);
      snap({ comparing: [], swapping: [low], sorted: [...sorted], pivot: low, low, high, note: `枢轴 ${pivot} 正式归位到最终位置 [${low}]！`, activeCodeLine: 9 });
      qsort(lo, low - 1);
      qsort(low + 1, hi);
    };
    qsort(0, n - 1);
  } else if (algo === 'selection') {
    codeLines = [
      'for (int i = 0; i < n - 1; i++) {',
      '  int min = i;',
      '  for (int j = i + 1; j < n; j++)',
      '    if (A[j] < A[min]) min = j;',
      '  if (min != i) swap(A[i], A[min]);',
      '}',
    ];
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        if (a[j] < a[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [a[i], a[minIdx]] = [a[minIdx], a[i]];
        swaps++;
      }
      snap({ comparing: [], swapping: [i, minIdx], sorted: Array.from({ length: i + 1 }, (_, k) => k), note: `第 ${i + 1} 趟选出最小元素 ${a[i]}，交换至最终位置 [${i}]。`, activeCodeLine: 5 });
    }
  } else if (algo === 'heap') {
    codeLines = [
      '// 建大根堆 (O(n)) + 逐趟交换堆顶下坠',
      'void HeapAdjust(int A[], int k, int len) {',
      '  for (int i = 2*k+1; i < len; i = 2*i+1) {',
      '    if (i+1 < len && A[i] < A[i+1]) i++;',
      '    if (A[k] >= A[i]) break;',
      '    swap(A[k], A[i]); k = i;',
      '  }',
      '}',
      'for (i = n-1; i > 0; i--) { swap(A[0], A[i]); HeapAdjust(A,0,i); }',
    ];
    const sorted = new Set<number>();
    const siftDown = (k: number, len: number, phase: string) => {
      let cur = k;
      while (2 * cur + 1 < len) {
        let child = 2 * cur + 1;
        if (child + 1 < len) {
          comparisons++;
          if (a[child] < a[child + 1]) child++;
        }
        comparisons++;
        snap({ comparing: [cur, child], swapping: [], sorted: [...sorted], heapSize: len, note: `${phase}：比较父结点 [${cur}]=${a[cur]} 与较大孩子 [${child}]=${a[child]}。`, activeCodeLine: 4 });
        if (a[cur] >= a[child]) break;
        [a[cur], a[child]] = [a[child], a[cur]];
        swaps++;
        snap({ comparing: [], swapping: [cur, child], sorted: [...sorted], heapSize: len, note: `下坠交换 [${cur}] ↔ [${child}]，维持大根堆性质！`, activeCodeLine: 6 });
        cur = child;
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i, n, '初建大根堆');
    snap({ comparing: [], swapping: [], sorted: [], heapSize: n, note: `初建大根堆完成！堆顶 A[0]=${a[0]} 为全数组最大值。`, activeCodeLine: 9 });
    for (let i = n - 1; i > 0; i--) {
      [a[0], a[i]] = [a[i], a[0]];
      swaps++;
      sorted.add(i);
      snap({ comparing: [], swapping: [0, i], sorted: [...sorted], heapSize: i, note: `将堆顶最大值 ${a[i]} 换至末尾最终位置 [${i}]，堆大小减为 ${i}！`, activeCodeLine: 9 });
      siftDown(0, i, '堆顶下坠');
    }
    sorted.add(0);
  } else if (algo === 'merge') {
    codeLines = [
      'void MergeSort(int A[], int low, int high) {',
      '  if (low >= high) return;',
      '  int mid = (low + high) / 2;',
      '  MergeSort(A, low, mid);',
      '  MergeSort(A, mid + 1, high);',
      '  Merge(A, low, mid, high); // 稳定二路合并',
      '}',
    ];
    const msort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      msort(lo, mid);
      msort(mid + 1, hi);
      const tmp: number[] = [];
      let i = lo;
      let j = mid + 1;
      while (i <= mid && j <= hi) {
        comparisons++;
        if (a[i] <= a[j]) tmp.push(a[i++]);
        else tmp.push(a[j++]);
      }
      while (i <= mid) tmp.push(a[i++]);
      while (j <= hi) tmp.push(a[j++]);
      for (let t = 0; t < tmp.length; t++) {
        a[lo + t] = tmp[t];
        swaps++;
      }
      snap({ comparing: [], swapping: Array.from({ length: hi - lo + 1 }, (_, k) => lo + k), sorted: lo === 0 && hi === n - 1 ? Array.from({ length: n }, (_, k) => k) : [], note: `合并有序子表 [${lo}..${mid}] 与 [${mid + 1}..${hi}] → [${tmp.join(', ')}]。`, activeCodeLine: 6 });
    };
    msort(0, n - 1);
  } else {
    // Radix sort (LSD)
    codeLines = [
      '// 基数排序 (LSD)：按个位→十位分配收集，不比较！',
      'for (exp = 1; max / exp > 0; exp *= 10) {',
      '  for (i = 0; i < n; i++) bucket[(A[i]/exp)%10].push(A[i]);',
      '  按 0~9 桶顺序先进先出收集回 A[];',
      '}',
    ];
    const maxVal = Math.max(...a.map((x) => Math.abs(x)), 1);
    for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
      const buckets: number[][] = Array.from({ length: 10 }, () => []);
      for (const v of a) buckets[Math.floor(Math.abs(v) / exp) % 10].push(v);
      let idx = 0;
      for (const b of buckets) for (const v of b) a[idx++] = v;
      swaps += n;
      snap({ comparing: [], swapping: Array.from({ length: n }, (_, k) => k), sorted: Math.floor(maxVal / (exp * 10)) === 0 ? Array.from({ length: n }, (_, k) => k) : [], note: `按位权 ${exp}（${exp === 1 ? '个位' : exp === 10 ? '十位' : '百位'}）完成分配收集：[${a.join(', ')}]。`, activeCodeLine: 4 });
    }
  }

  snap({ comparing: [], swapping: [], sorted: Array.from({ length: n }, (_, k) => k), note: `${SORT_META[algo].name} 完成！最终有序序列：[${a.join(', ')}]。`, activeCodeLine: 1 });

  return { codeLines, steps, comparisons, swaps, meta: SORT_META[algo] };
}

export function calcOptimalMerge(runLengths: number[], kWays: number) {
  const k = Math.max(2, Math.min(8, Math.round(kWays)));
  const raw = runLengths.filter((x) => Number.isFinite(x) && x > 0);
  const n = raw.length;
  if (n <= 1) return { dummyRunsNeeded: 0, totalRunsAfterPadding: n, wplReadsWrites: 0, mergePasses: [] as string[] };
  const rem = (n - 1) % (k - 1);
  const dummyRunsNeeded = rem === 0 ? 0 : k - 1 - rem;
  const heap = [...raw, ...new Array(dummyRunsNeeded).fill(0)];
  let wpl = 0;
  const mergePasses: string[] = [];

  while (heap.length > 1) {
    heap.sort((a, b) => a - b);
    const take = heap.splice(0, Math.min(k, heap.length));
    const sum = take.reduce((a, b) => a + b, 0);
    wpl += sum;
    mergePasses.push(`合并 [${take.join(', ')}] → ${sum}`);
    heap.push(sum);
  }

  return {
    dummyRunsNeeded,
    totalRunsAfterPadding: n + dummyRunsNeeded,
    wplReadsWrites: wpl, // total block reads = total block writes = WPL
    mergePasses,
  };
}
