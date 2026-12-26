// 408 Computer Networks Exact Mathematical & Protocol Simulation Engines

export interface DelayResult {
  txDelayMs: number;
  propDelayMs: number;
  totalOnePacketMs: number;
  bdpBits: number;
  bdpBytes: number;
}

export function calcNetworkDelays(
  packetBytes: number,
  rateMbps: number,
  distanceKm: number,
  propSpeedKmPerMs = 200, // ~2×10^8 m/s in fiber/copper
): DelayResult {
  const bits = packetBytes * 8;
  const txDelayMs = (bits / (rateMbps * 1e6)) * 1000;
  const propDelayMs = distanceKm / propSpeedKmPerMs;
  const bdpBits = rateMbps * 1e6 * (propDelayMs / 1000);
  return {
    txDelayMs,
    propDelayMs,
    totalOnePacketMs: txDelayMs + propDelayMs,
    bdpBits,
    bdpBytes: bdpBits / 8,
  };
}

export interface ChannelCapacityResult {
  nyquistBps: number;
  shannonBps: number;
  snrLinear: number;
  effectiveLimitBps: number;
  bottleneck: 'nyquist' | 'shannon';
}

export function calcChannelCapacity(
  bandwidthHz: number,
  levelsV: number,
  snrDb: number,
): ChannelCapacityResult {
  const nyquistBps = 2 * bandwidthHz * Math.log2(Math.max(2, levelsV));
  const snrLinear = Math.pow(10, snrDb / 10);
  const shannonBps = bandwidthHz * Math.log2(1 + snrLinear);
  const effectiveLimitBps = Math.min(nyquistBps, shannonBps);
  return {
    nyquistBps,
    shannonBps,
    snrLinear,
    effectiveLimitBps,
    bottleneck: nyquistBps <= shannonBps ? 'nyquist' : 'shannon',
  };
}

export type LineEncoding = 'nrz' | 'manchester' | 'diff_manchester';

export interface SignalSegment {
  bitIndex: number;
  bit: '0' | '1';
  firstHalf: number; // +1 or -1
  secondHalf: number; // +1 or -1
}

// IEEE 802.3 Manchester convention: 1 = low->high (-1 to +1), 0 = high->low (+1 to -1)
// Differential Manchester: start-of-bit transition on '0', no start transition on '1', ALWAYS mid-bit transition
export function encodeLineSignal(bitStr: string, encoding: LineEncoding): SignalSegment[] {
  const clean = bitStr.replace(/[^01]/g, '').slice(0, 10) || '10110010';
  const out: SignalSegment[] = [];
  let prevEnd = 1;

  for (let i = 0; i < clean.length; i++) {
    const bit = clean[i] as '0' | '1';
    if (encoding === 'nrz') {
      const level = bit === '1' ? 1 : -1;
      out.push({ bitIndex: i, bit, firstHalf: level, secondHalf: level });
      prevEnd = level;
    } else if (encoding === 'manchester') {
      // IEEE 802.3 standard: 0 = +1 -> -1, 1 = -1 -> +1
      const firstHalf = bit === '1' ? -1 : 1;
      const secondHalf = -firstHalf;
      out.push({ bitIndex: i, bit, firstHalf, secondHalf });
      prevEnd = secondHalf;
    } else {
      // Differential Manchester: 0 -> invert at boundary; 1 -> stay same at boundary; mid-bit always inverts
      const firstHalf = bit === '0' ? -prevEnd : prevEnd;
      const secondHalf = -firstHalf;
      out.push({ bitIndex: i, bit, firstHalf, secondHalf });
      prevEnd = secondHalf;
    }
  }
  return out;
}

export type SlidingProtocol = 'sw' | 'gbn' | 'sr';

export interface SlidingWindowCheck {
  seqSpace: number;
  maxTx: number;
  maxRx: number;
  valid: boolean;
  ruleText: string;
  retransmitFrames: number[];
  summary: string;
}

export function analyzeSlidingWindow(
  protocol: SlidingProtocol,
  seqBits: number,
  winTx: number,
  winRx: number,
  droppedFrame: number | null,
): SlidingWindowCheck {
  const seqSpace = 1 << seqBits;
  const maxTx = protocol === 'sw' ? 1 : protocol === 'gbn' ? seqSpace - 1 : seqSpace >> 1;
  const maxRx = protocol === 'sw' || protocol === 'gbn' ? 1 : seqSpace >> 1;
  const effRx = protocol === 'sr' ? winRx : 1;
  const valid = winTx >= 1 && winTx <= maxTx && effRx >= 1 && effRx <= maxRx && winTx + effRx <= seqSpace;

  const ruleText =
    protocol === 'sw'
      ? '停等协议：W_T = 1，W_R = 1（只需 1 位序号即可区分新旧帧）'
      : protocol === 'gbn'
        ? `GBN 回退 N 帧：W_T ≤ 2ⁿ - 1 = ${maxTx}，W_R = 1（累计确认，丢 1 帧须重传后续整窗口）`
        : `SR 选择重传：W_T ≤ 2ⁿ⁻¹ = ${maxTx} 且 W_T + W_R ≤ 2ⁿ = ${seqSpace}（逐帧确认，接收方缓存乱序帧）`;

  let retransmitFrames: number[] = [];
  if (droppedFrame !== null && droppedFrame >= 0 && droppedFrame < winTx) {
    if (protocol === 'gbn') {
      for (let f = droppedFrame; f < winTx; f++) retransmitFrames.push(f);
    } else {
      retransmitFrames = [droppedFrame];
    }
  }

  const summary =
    droppedFrame === null
      ? `正常流水发送帧 0~${winTx - 1}，接收方有序交付并滑动窗口。`
      : protocol === 'gbn'
        ? `帧 #${droppedFrame} 丢失！接收方丢弃乱序到达的后续帧，发送方超时后回退重传帧 ${retransmitFrames.map((f) => `#${f}`).join(', ')}。`
        : protocol === 'sr'
          ? `帧 #${droppedFrame} 丢失！接收方缓存后续乱序帧，仅对帧 #${droppedFrame} 超时重传（共重传 1 帧）。`
          : `帧 #${droppedFrame} 丢失！发送方等待超时后重传该帧。`;

  return { seqSpace, maxTx, maxRx, valid, ruleText, retransmitFrames, summary };
}

export interface CsmaCdResult {
  tauUs: number;
  contentionUs: number;
  minFrameBits: number;
  minFrameBytes: number;
  maxCableFor64BMeters: number;
}

export function calcCsmaCd(
  cableMeters: number,
  rateMbps: number,
  propSpeedMPerUs = 200, // 2×10^8 m/s = 200 m/μs
): CsmaCdResult {
  const tauUs = cableMeters / propSpeedMPerUs;
  const contentionUs = 2 * tauUs;
  const minFrameBits = contentionUs * rateMbps; // μs * Mbit/s = bits
  const minFrameBytes = minFrameBits / 8;
  // For standard 64B (512 bits) minimum frame: 2 * d / v * R = 512 => d = 512 * v / (2 * R)
  const maxCableFor64BMeters = (512 * propSpeedMPerUs) / (2 * rateMbps);
  return { tauUs, contentionUs, minFrameBits, minFrameBytes, maxCableFor64BMeters };
}

// IPv4 & CIDR Longest Prefix Match
export interface RouteEntry {
  id: string;
  dest: string;
  prefix: number;
  nextHop: string;
  iface: string;
  portIndex: number; // 0..3
  note: string;
}

export const DEFAULT_ROUTING_TABLE: RouteEntry[] = [
  { id: 'r0', dest: '202.118.1.0', prefix: 26, nextHop: '直连交付', iface: 'E0 (/26 子网)', portIndex: 0, note: '精确子网 202.118.1.0~63' },
  { id: 'r1', dest: '202.118.1.0', prefix: 25, nextHop: '10.0.1.2', iface: 'S1 (/25 聚合)', portIndex: 1, note: '范围 202.118.1.0~127' },
  { id: 'r2', dest: '202.118.0.0', prefix: 16, nextHop: '10.0.2.2', iface: 'S2 (/16 骨干)', portIndex: 2, note: '范围 202.118.0.0~255.255' },
  { id: 'r3', dest: '0.0.0.0', prefix: 0, nextHop: '10.0.3.1', iface: 'S3 (默认路由)', portIndex: 3, note: '兜底出口 0.0.0.0/0' },
];

export function ipToUint32(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = ((val << 8) | n) >>> 0;
  }
  return val;
}

export function uint32ToIp(val: number): string {
  return [(val >>> 24) & 255, (val >>> 16) & 255, (val >>> 8) & 255, val & 255].join('.');
}

export function prefixToMask(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return (~((1 << (32 - prefix)) - 1)) >>> 0;
}

export interface RouteMatchResult {
  validIp: boolean;
  ipClean: string;
  matchedIds: string[];
  winner: RouteEntry | null;
  checks: { entry: RouteEntry; maskStr: string; maskedResult: string; matched: boolean }[];
}

export function matchLongestPrefix(ipStr: string, table = DEFAULT_ROUTING_TABLE): RouteMatchResult {
  const ipNum = ipToUint32(ipStr);
  if (ipNum === null) {
    return { validIp: false, ipClean: ipStr, matchedIds: [], winner: null, checks: [] };
  }
  const checks = table.map((entry) => {
    const mask = prefixToMask(entry.prefix);
    const destNum = ipToUint32(entry.dest) ?? 0;
    const masked = (ipNum & mask) >>> 0;
    const destMasked = (destNum & mask) >>> 0;
    const matched = masked === destMasked;
    return {
      entry,
      maskStr: uint32ToIp(mask),
      maskedResult: uint32ToIp(masked),
      matched,
    };
  });

  const matchedChecks = checks.filter((c) => c.matched).sort((a, b) => b.entry.prefix - a.entry.prefix);
  return {
    validIp: true,
    ipClean: uint32ToIp(ipNum),
    matchedIds: matchedChecks.map((c) => c.entry.id),
    winner: matchedChecks[0]?.entry ?? null,
    checks,
  };
}

// IPv4 MTU Fragmentation (strict 408 8-byte alignment rule!)
export interface IpFragment {
  index: number;
  totalLen: number;
  headerLen: number;
  payloadLen: number;
  mf: 0 | 1;
  offsetBytes: number;
  offsetField: number; // offsetBytes / 8
}

export interface IpFragmentOutput {
  originalTotal: number;
  headerLen: number;
  originalPayload: number;
  mtu: number;
  maxPayloadPerFrag: number;
  fragments: IpFragment[];
}

export function fragmentIpv4(totalBytes: number, mtuBytes: number, headerBytes = 20): IpFragmentOutput {
  const hdr = Math.max(20, Math.min(60, Math.floor(headerBytes / 4) * 4));
  const total = Math.max(hdr + 8, Math.round(totalBytes));
  const mtu = Math.max(hdr + 8, Math.round(mtuBytes));
  const origPayload = total - hdr;
  // 408 critical rule: non-final fragment data length MUST be a multiple of 8 bytes!
  const maxPayloadPerFrag = Math.max(8, Math.floor((mtu - hdr) / 8) * 8);

  const fragments: IpFragment[] = [];
  let offset = 0;
  let idx = 0;
  while (offset < origPayload) {
    const remaining = origPayload - offset;
    const isLast = remaining <= maxPayloadPerFrag;
    const payloadLen = isLast ? remaining : maxPayloadPerFrag;
    fragments.push({
      index: idx,
      totalLen: hdr + payloadLen,
      headerLen: hdr,
      payloadLen,
      mf: isLast ? 0 : 1,
      offsetBytes: offset,
      offsetField: offset / 8,
    });
    offset += payloadLen;
    idx++;
  }

  return {
    originalTotal: total,
    headerLen: hdr,
    originalPayload: origPayload,
    mtu,
    maxPayloadPerFrag,
    fragments,
  };
}

// TCP Congestion Control (Reno: Slow Start, Congestion Avoidance, Fast Recovery, Timeout)
export type TcpLossType = 'tdack' | 'timeout';

export interface TcpCongestionPoint {
  rtt: number; // 1-based
  cwnd: number;
  ssthresh: number;
  effectiveWin: number; // min(cwnd, rwnd)
  phase: '慢开始' | '拥塞避免' | '快恢复' | '超时重传';
  event?: string;
}

export function simulateTcpReno(
  initSsthresh: number,
  rwnd: number,
  lossEvents: { rtt: number; type: TcpLossType }[],
  totalRtts = 16,
): TcpCongestionPoint[] {
  const lossMap = new Map<number, TcpLossType>();
  for (const ev of lossEvents) lossMap.set(ev.rtt, ev.type);

  const points: TcpCongestionPoint[] = [];
  let cwnd = 1;
  let ssthresh = Math.max(2, Math.round(initSsthresh));

  for (let rtt = 1; rtt <= totalRtts; rtt++) {
    const loss = lossMap.get(rtt);
    let phase: TcpCongestionPoint['phase'] = cwnd < ssthresh ? '慢开始' : '拥塞避免';
    let event: string | undefined;

    if (rtt > 1) {
      const prevLoss = lossMap.get(rtt - 1);
      if (prevLoss === 'timeout') {
        ssthresh = Math.max(2, Math.floor(cwnd / 2));
        cwnd = 1;
        phase = '超时重传';
        event = `RTO 超时：ssthresh → ${ssthresh}，cwnd 骤降为 1，重新慢开始`;
      } else if (prevLoss === 'tdack') {
        ssthresh = Math.max(2, Math.floor(cwnd / 2));
        cwnd = ssthresh; // TCP Reno Fast Recovery
        phase = '快恢复';
        event = `3 个冗余 ACK：ssthresh → ${ssthresh}，cwnd 直接置为 ${cwnd} 进入拥塞避免`;
      } else if (cwnd < ssthresh) {
        cwnd = Math.min(ssthresh, cwnd * 2);
        phase = cwnd < ssthresh ? '慢开始' : '拥塞避免';
      } else {
        cwnd += 1;
        phase = '拥塞避免';
      }
    }

    if (loss === 'timeout') {
      event = (event ? event + '；' : '') + '本轮发生超时 RTO！';
    } else if (loss === 'tdack') {
      event = (event ? event + '；' : '') + '本轮收到 3 个冗余 ACK！';
    }

    points.push({
      rtt,
      cwnd,
      ssthresh,
      effectiveWin: Math.min(cwnd, rwnd),
      phase,
      event,
    });
  }
  return points;
}

export interface HttpTimingResult {
  nonPersistentRtts: number;
  persistentNonPipeRtts: number;
  persistentPipeRtts: number;
  nonPersistentMs: number;
  persistentNonPipeMs: number;
  persistentPipeMs: number;
}

export function calcHttpTiming(objects: number, rttMs: number): HttpTimingResult {
  const n = Math.max(1, Math.round(objects));
  // 1 base HTML (2 RTT: 1 handshake + 1 request) + N embedded objects
  const nonPersistentRtts = 2 + 2 * n; // sequential non-persistent
  const persistentNonPipeRtts = 2 + n; // 1 handshake + 1 base + N sequential requests
  const persistentPipeRtts = 3; // 1 handshake + 1 base + 1 pipelined batch for all N objects
  return {
    nonPersistentRtts,
    persistentNonPipeRtts,
    persistentPipeRtts,
    nonPersistentMs: nonPersistentRtts * rttMs,
    persistentNonPipeMs: persistentNonPipeRtts * rttMs,
    persistentPipeMs: persistentPipeRtts * rttMs,
  };
}
