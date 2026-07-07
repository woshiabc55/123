import { useEffect, useRef } from "react";

export type PlayerKeys = {
  up: string;
  down: string;
  left: string;
  right: string;
  attack: string;
  block: string;
  dodge: string;
};

export const PLAYER1_KEYS: PlayerKeys = {
  up: "KeyW",
  down: "KeyS",
  left: "KeyA",
  right: "KeyD",
  attack: "KeyF",
  block: "KeyG",
  dodge: "KeyH",
};

export const PLAYER2_KEYS: PlayerKeys = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  attack: "Slash",
  block: "Period",
  dodge: "Comma",
};

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attack: boolean;
  block: boolean;
  dodge: boolean;
  /** attack 是否为"刚刚按下"（边沿触发，本帧消费） */
  attackPressed: boolean;
  dodgePressed: boolean;
}

function emptyInput(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    attack: false,
    block: false,
    dodge: false,
    attackPressed: false,
    dodgePressed: false,
  };
}

/**
 * 双人键盘监听：返回两个玩家的输入状态。
 * 每帧调用 consume() 来清除边沿触发标志。
 */
export function useKeyboard() {
  const p1 = useRef<InputState>(emptyInput());
  const p2 = useRef<InputState>(emptyInput());
  const justPressed = useRef<Set<string>>(new Set());

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // 防止方向键/空格滚动页面
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Space",
        ].includes(e.code)
      ) {
        e.preventDefault();
      }
      // 重复键不算边沿
      if (!e.repeat) {
        justPressed.current.add(e.code);
      }
      applyCode(e.code, true, p1.current, p2.current);
    };
    const up = (e: KeyboardEvent) => {
      applyCode(e.code, false, p1.current, p2.current);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  /** 在游戏循环里调用：刷新边沿触发并返回当前帧状态快照 */
  const consume = (): { p1: InputState; p2: InputState } => {
    p1.current.attackPressed = justPressed.current.has(PLAYER1_KEYS.attack);
    p1.current.dodgePressed = justPressed.current.has(PLAYER1_KEYS.dodge);
    p2.current.attackPressed = justPressed.current.has(PLAYER2_KEYS.attack);
    p2.current.dodgePressed = justPressed.current.has(PLAYER2_KEYS.dodge);
    justPressed.current.clear();
    return {
      p1: { ...p1.current },
      p2: { ...p2.current },
    };
  };

  return { p1Ref: p1, p2Ref: p2, consume };
}

function applyCode(
  code: string,
  isDown: boolean,
  p1: InputState,
  p2: InputState
) {
  const applyTo = (state: InputState, keys: PlayerKeys) => {
    if (code === keys.up) state.up = isDown;
    else if (code === keys.down) state.down = isDown;
    else if (code === keys.left) state.left = isDown;
    else if (code === keys.right) state.right = isDown;
    else if (code === keys.attack) state.attack = isDown;
    else if (code === keys.block) state.block = isDown;
    else if (code === keys.dodge) state.dodge = isDown;
  };
  applyTo(p1, PLAYER1_KEYS);
  applyTo(p2, PLAYER2_KEYS);
}
