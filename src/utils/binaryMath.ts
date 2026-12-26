export interface ComplementResult {
  aDec: number;
  bDec: number;
  operation: 'add' | 'sub';
  aBin: string;
  bBin: string;
  bEffBin: string;
  sumBin: string;
  sumSigned: number;
  sumUnsigned: number;
  trueResult: number;
  doubleSignA: string;
  doubleSignB: string;
  doubleSignSum: string;
  carryChain: number[]; // length 9: c0 (initial cin) .. c8 (cout)
  OF: number;
  SF: number;
  ZF: number;
  CF: number;
  overflowType: 'none' | 'positive' | 'negative';
  explanation: string;
}

export function clampInt8(v: number): number {
  return Math.max(-128, Math.min(127, Math.round(v)));
}

export function toTwosComplement8(n: number): string {
  const clamped = clampInt8(n);
  return ((clamped & 0xff) >>> 0).toString(2).padStart(8, '0');
}

export function fromTwosComplement8(bin: string): number {
  const v = parseInt(bin, 2) & 0xff;
  return v >= 128 ? v - 256 : v;
}

export function toDoubleSign10(n: number): string {
  const clamped = clampInt8(n);
  const masked = clamped & 0x1ff;
  return (masked >>> 0).toString(2).padStart(9, '0');
}

export function computeComplementOp(
  opA: number,
  opB: number,
  operation: 'add' | 'sub',
): ComplementResult {
  const aDec = clampInt8(opA);
  const bDec = clampInt8(opB);
  const aVal = aDec & 0xff;
  const bVal = bDec & 0xff;
  const bEffVal = operation === 'add' ? bVal : (~bVal) & 0xff;
  const cin0 = operation === 'add' ? 0 : 1;

  const carryChain: number[] = [cin0];
  let c = cin0;
  let resultVal = 0;

  for (let i = 0; i < 8; i++) {
    const bitA = (aVal >> i) & 1;
    const bitB = (bEffVal >> i) & 1;
    const sum = bitA + bitB + c;
    const outBit = sum & 1;
    c = sum >> 1;
    if (outBit) resultVal |= 1 << i;
    carryChain.push(c);
  }

  const c7 = carryChain[7]; // carry into MSB (sign bit)
  const c8 = carryChain[8]; // carry out of MSB

  const OF = c7 ^ c8;
  const SF = (resultVal >> 7) & 1;
  const ZF = resultVal === 0 ? 1 : 0;
  // Standard x86 / 408 convention:
  // ADD: CF = Cout (c8)
  // SUB (A - B = A + ~B + 1): CF = borrow = Cout ^ 1 (i.e. 1 when unsigned A < B)
  const CF = operation === 'add' ? c8 : c8 ^ 1;

  const trueResult = operation === 'add' ? aDec + bDec : aDec - bDec;
  const overflowType: 'none' | 'positive' | 'negative' =
    OF === 0 ? 'none' : trueResult > 127 ? 'positive' : 'negative';

  // Double-sign bit (变形补码) for 8-bit signed operands: 2 sign bits + 7 magnitude bits = 9 bits (mod 512)
  const a9 = aDec & 0x1ff;
  const bEff9 = operation === 'add' ? bDec & 0x1ff : ((-bDec) & 0x1ff);
  const sum9 = (a9 + bEff9) & 0x1ff;
  const doubleSignSum = (sum9 >>> 0).toString(2).padStart(9, '0');
  const signPair = doubleSignSum.slice(0, 2);

  let explanation = '';
  if (OF === 1) {
    explanation =
      signPair === '01'
        ? `正溢出！最高位进位 C8=${c8} 与次高位进位 C7=${c7} 不同（OF=1），双符号位为 01，真实结果 ${trueResult} 超出 8 位补码上限 +127。`
        : `负溢出！最高位进位 C8=${c8} 与次高位进位 C7=${c7} 不同（OF=1），双符号位为 10，真实结果 ${trueResult} 低于 8 位补码下限 -128。`;
  } else {
    explanation = `无有符号溢出（OF=0，双符号位 ${signPair}）。C7=${c7} 与 C8=${c8} 相同，补码结果 ${fromTwosComplement8(
      resultVal.toString(2).padStart(8, '0'),
    )} 正确。${
      operation === 'sub'
        ? `减法借位标志 CF = C8 ⊕ 1 = ${CF}（按无符号数 ${aVal} - ${bVal} ${
            CF ? '产生借位' : '未产生借位'
          }）。`
        : `无符号进位标志 CF = C8 = ${CF}。`
    }`;
  }

  return {
    aDec,
    bDec,
    operation,
    aBin: aVal.toString(2).padStart(8, '0'),
    bBin: bVal.toString(2).padStart(8, '0'),
    bEffBin: bEffVal.toString(2).padStart(8, '0'),
    sumBin: resultVal.toString(2).padStart(8, '0'),
    sumSigned: fromTwosComplement8(resultVal.toString(2).padStart(8, '0')),
    sumUnsigned: resultVal,
    trueResult,
    doubleSignA: (a9 >>> 0).toString(2).padStart(9, '0'),
    doubleSignB: bEff9.toString(2).padStart(9, '0'),
    doubleSignSum,
    carryChain,
    OF,
    SF,
    ZF,
    CF,
    overflowType,
    explanation,
  };
}

export type Float754Kind = 'normalized' | 'subnormal' | 'zero' | 'infinity' | 'nan';

export interface Float754Result {
  inputRaw: string;
  value: number;
  hex: string;
  bits: string; // 32-char '0'/'1'
  signBit: number;
  expBits: string; // 8-char
  expRaw: number; // 0..255
  expBias: number; // 127
  expTrue: number | null; // null for Inf/NaN
  mantBits: string; // 23-char
  kind: Float754Kind;
  kindLabel: string;
  hiddenBit: string;
  formulaText: string;
  mantissaValue: number;
}

export function parseFloat32Input(raw: string): Float754Result {
  const trimmed = raw.trim();
  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);

  let val: number;
  if (/^0x[0-9a-fA-F]{1,8}$/i.test(trimmed)) {
    const u32 = parseInt(trimmed, 16) >>> 0;
    view.setUint32(0, u32, false);
    val = view.getFloat32(0, false);
  } else if (/^[01]{32}$/.test(trimmed)) {
    const u32 = parseInt(trimmed, 2) >>> 0;
    view.setUint32(0, u32, false);
    val = view.getFloat32(0, false);
  } else if (trimmed.toLowerCase() === 'nan') {
    view.setUint32(0, 0x7fc00000, false);
    val = NaN;
  } else if (trimmed.toLowerCase() === '-inf' || trimmed.toLowerCase() === '-infinity') {
    view.setUint32(0, 0xff800000, false);
    val = -Infinity;
  } else if (trimmed.toLowerCase() === 'inf' || trimmed.toLowerCase() === '+inf' || trimmed.toLowerCase() === 'infinity') {
    view.setUint32(0, 0x7f800000, false);
    val = Infinity;
  } else {
    const parsed = Number(trimmed);
    val = Number.isNaN(parsed) ? 0 : parsed;
    view.setFloat32(0, val, false);
    val = view.getFloat32(0, false);
  }

  const u32 = view.getUint32(0, false);
  const bits = u32.toString(2).padStart(32, '0');
  const hex = '0x' + u32.toString(16).toUpperCase().padStart(8, '0');
  const signBit = (u32 >>> 31) & 1;
  const expRaw = (u32 >>> 23) & 0xff;
  const mantRaw = u32 & 0x7fffff;
  const expBits = bits.slice(1, 9);
  const mantBits = bits.slice(9);

  let mantissaFrac = 0;
  for (let i = 0; i < 23; i++) {
    if (mantBits[i] === '1') mantissaFrac += Math.pow(2, -(i + 1));
  }

  let kind: Float754Kind;
  let kindLabel: string;
  let expTrue: number | null;
  let hiddenBit: string;
  let formulaText: string;

  if (expRaw === 0xff) {
    if (mantRaw === 0) {
      kind = 'infinity';
      kindLabel = signBit ? '负无穷 (-∞)' : '正无穷 (+∞)';
      expTrue = null;
      hiddenBit = '-';
      formulaText = `阶码全 1 且尾数全 0 ⇒ ${signBit ? '-∞' : '+∞'}`;
    } else {
      kind = 'nan';
      kindLabel = '非数 (NaN)';
      expTrue = null;
      hiddenBit = '-';
      formulaText = '阶码全 1 且尾数非 0 ⇒ NaN（用于表示 0/0、√-1 等非法结果）';
    }
  } else if (expRaw === 0) {
    if (mantRaw === 0) {
      kind = 'zero';
      kindLabel = signBit ? '负零 (-0.0)' : '正零 (+0.0)';
      expTrue = 0;
      hiddenBit = '0';
      formulaText = `阶码全 0 且尾数全 0 ⇒ ${signBit ? '-0.0' : '+0.0'}`;
    } else {
      kind = 'subnormal';
      kindLabel = '非规格化数 (Subnormal)';
      expTrue = -126; // 408高频考点：非规格化数真指数固定为 -126，而非 -127！
      hiddenBit = '0';
      formulaText = `(-1)^${signBit} × 0.${mantBits.slice(0, 8)}… × 2^(-126) ≈ ${val.toExponential(4)}`;
    }
  } else {
    kind = 'normalized';
    kindLabel = '规格化数 (Normalized)';
    expTrue = expRaw - 127;
    hiddenBit = '1';
    formulaText = `(-1)^${signBit} × (1 + ${mantissaFrac.toFixed(6).replace(/\.?0+$/, '') || '0'}) × 2^(${expRaw}-127 = ${expTrue})`;
  }

  return {
    inputRaw: raw,
    value: val,
    hex,
    bits,
    signBit,
    expBits,
    expRaw,
    expBias: 127,
    expTrue,
    mantBits,
    kind,
    kindLabel,
    hiddenBit,
    formulaText,
    mantissaValue: kind === 'normalized' ? 1 + mantissaFrac : mantissaFrac,
  };
}

export function toggleFloat32Bit(currentBits: string, index: number): string {
  const arr = currentBits.split('');
  arr[index] = arr[index] === '1' ? '0' : '1';
  return arr.join('');
}

export interface BoothStep {
  step: number;
  label: string;
  acc: string; // 5-bit double-sign
  mq: string; // 4-bit
  qMinus1: string; // 1-bit
  action: string;
  pair: string;
}

export interface BoothResult {
  aDec: number;
  bDec: number;
  xBin: string;
  negXBin: string;
  productDec: number;
  productBin: string;
  steps: BoothStep[];
}

function add5(a: number, b: number): number {
  return (a + b) & 0x1f;
}

function toBin(v: number, bits: number): string {
  const mask = (1 << bits) - 1;
  return ((v & mask) >>> 0).toString(2).padStart(bits, '0');
}

// 4-bit signed Booth multiplication (-8 .. +7) using 5-bit ACC (double sign)
export function computeBoothMul(rawA: number, rawB: number): BoothResult {
  const aDec = Math.max(-7, Math.min(7, Math.round(rawA)));
  const bDec = Math.max(-7, Math.min(7, Math.round(rawB)));
  const x5 = aDec & 0x1f;
  const negX5 = (-aDec) & 0x1f;

  let acc = 0;
  let mq = bDec & 0x0f;
  let qm1 = 0;

  const steps: BoothStep[] = [
    {
      step: 0,
      label: '初始化',
      acc: toBin(acc, 5),
      mq: toBin(mq, 4),
      qMinus1: String(qm1),
      pair: `${mq & 1}${qm1}`,
      action: `ACC=00000, MQ=${toBin(mq, 4)} (y=${bDec}), 附加位 Q₋₁=0`,
    },
  ];

  for (let i = 1; i <= 4; i++) {
    const q0 = mq & 1;
    const pair = `${q0}${qm1}`;
    let actionDesc = '';
    if (pair === '01') {
      acc = add5(acc, x5);
      actionDesc = `判别 01 → ACC + [X]补 = ${toBin(acc, 5)}`;
    } else if (pair === '10') {
      acc = add5(acc, negX5);
      actionDesc = `判别 10 → ACC + [-X]补 = ${toBin(acc, 5)}`;
    } else {
      actionDesc = `判别 ${pair} → 部分积不变`;
    }

    // Arithmetic right shift of (acc, mq, qm1)
    const nextQm1 = mq & 1;
    const accLsb = acc & 1;
    const signBit = (acc >> 4) & 1;
    mq = ((mq >> 1) | (accLsb << 3)) & 0x0f;
    acc = ((acc >> 1) | (signBit << 4)) & 0x1f;
    qm1 = nextQm1;

    steps.push({
      step: i,
      label: `第 ${i} 拍`,
      acc: toBin(acc, 5),
      mq: toBin(mq, 4),
      qMinus1: String(qm1),
      pair,
      action: `${actionDesc}；算术右移 1 位 → 新 Q₋₁=${qm1}`,
    });
  }

  const productBin = toBin(acc, 5).slice(1) + toBin(mq, 4); // 8-bit signed result
  const pVal = parseInt(productBin, 2);
  const productDec = pVal >= 128 ? pVal - 256 : pVal;

  return {
    aDec,
    bDec,
    xBin: toBin(x5, 5),
    negXBin: toBin(negX5, 5),
    productDec,
    productBin,
    steps,
  };
}
