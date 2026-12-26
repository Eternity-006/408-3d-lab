export interface InterruptEventInput {
  source: number; // 0..3 representing L1..L4
  arriveAt: number; // tick
  duration: number; // ticks
}

export interface InterruptTick {
  tick: number;
  active: number | null; // null = 主程序, 0..3 = L1..L4
  eventNote: string;
  preempted: boolean;
}

export interface InterruptSimOutput {
  ticks: InterruptTick[];
  executionOrder: string[];
  totalTicks: number;
}

export const SOURCE_NAMES = ['L1', 'L2', 'L3', 'L4'];
export const SOURCE_COLORS = ['#fb7185', '#fbbf24', '#38bdf8', '#a78bfa'];

// Hardware priority fixed order: L1(0) > L2(1) > L3(2) > L4(3)
// Mask matrix determines dynamic handling priority during nesting!
export function simulateNestedInterrupts(
  events: InterruptEventInput[],
  maskMatrix: boolean[][],
): InterruptSimOutput {
  const remaining = events.map((e) => ({
    ...e,
    left: e.duration,
    started: false,
    done: false,
  }));

  const stack: number[] = []; // currently active ISR stack (top is running)
  const ticks: InterruptTick[] = [];
  const executionOrder: string[] = [];
  let lastActive: number | null = null;

  for (let t = 0; t < 24; t++) {
    // Check if any pending arrived interrupts can run or preempt current
    const arrivedPending = remaining
      .filter((e) => !e.done && e.arriveAt <= t)
      .sort((a, b) => a.source - b.source); // lower index = higher hw priority

    let preempted = false;
    let note = '';

    if (stack.length === 0) {
      if (arrivedPending.length > 0) {
        const pick = arrivedPending[0];
        stack.push(pick.source);
        note = `响应中断 ${SOURCE_NAMES[pick.source]}（进入服务程序，置屏蔽字）`;
        if (!pick.started) {
          pick.started = true;
          executionOrder.push(SOURCE_NAMES[pick.source]);
        }
      } else {
        note = 'CPU 正常执行主程序';
      }
    } else {
      const current = stack[stack.length - 1];
      // Look for highest-priority arrived interrupt NOT masked by current
      const unmasked = arrivedPending.find(
        (e) => e.source !== current && !stack.includes(e.source) && !maskMatrix[current][e.source],
      );
      if (unmasked) {
        stack.push(unmasked.source);
        preempted = true;
        note = `${SOURCE_NAMES[unmasked.source]} 未被 ${SOURCE_NAMES[current]} 屏蔽 → 发生中断嵌套抢占！`;
        if (!unmasked.started) {
          unmasked.started = true;
          executionOrder.push(SOURCE_NAMES[unmasked.source]);
        }
      } else {
        const blocked = arrivedPending.filter(
          (e) => e.source !== current && !stack.includes(e.source) && maskMatrix[current][e.source],
        );
        if (blocked.length > 0) {
          note = `执行 ${SOURCE_NAMES[current]}（屏蔽了等待中的 ${blocked
            .map((b) => SOURCE_NAMES[b.source])
            .join('/')}）`;
        } else {
          note = `继续执行 ${SOURCE_NAMES[current]} 中断服务程序`;
        }
      }
    }

    const active = stack.length > 0 ? stack[stack.length - 1] : null;
    ticks.push({ tick: t, active, eventNote: note, preempted });
    lastActive = active;

    if (active !== null) {
      const item = remaining.find((e) => e.source === active)!;
      item.left -= 1;
      if (item.left <= 0) {
        item.done = true;
        stack.pop();
      }
    }

    if (remaining.every((e) => e.done) && t > Math.max(...events.map((e) => e.arriveAt)) + 1) {
      // Push one final main program tick
      ticks.push({ tick: t + 1, active: null, eventNote: '全部中断处理完毕，恢复主程序', preempted: false });
      break;
    }
  }

  void lastActive;
  return {
    ticks,
    executionOrder,
    totalTicks: ticks.length,
  };
}
