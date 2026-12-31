// Each trace is the run of one of my solutions, ported step by step. `line` is text on the source line it mirrors.
export const water = (height) => {
  const steps = [];
  let left = 0;
  let right = height.length - 1;
  let maxArea = 0;
  let best = null;
  let width;
  let currentHeight;
  let currentArea;
  const at = (line) => steps.push({ line, left, right, best, vars: { left, right, width, current_height: currentHeight, current_area: currentArea, max_area: maxArea } });
  at("left, right = 0");
  while (left < right) {
    width = right - left;
    at("width = right - left");
    currentHeight = Math.min(height[left], height[right]);
    at("current_height = min");
    currentArea = width * currentHeight;
    at("current_area = width");
    if (currentArea > maxArea) best = [left, right];
    maxArea = Math.max(maxArea, currentArea);
    at("max_area = max(");
    at("if height[left] < height[right]");
    if (height[left] < height[right]) {
      left += 1;
      at("left += 1");
    } else {
      right -= 1;
      at("right -= 1");
    }
  }
  at("return max_area");
  return steps;
};

export const substring = (s) => {
  const chars = [...s];
  const steps = [];
  let left = 0;
  let maxLength = 0;
  let right = -1;
  const seen = new Set();
  let best = [0, 0];
  const at = (line) =>
    steps.push({ line, left, right, best, vars: { left, right: right < 0 ? undefined : right, current_char: right < 0 ? undefined : `'${chars[right]}'`, chars_in_window: `{${[...seen].map((c) => `'${c}'`).join(", ")}}`, max_length: maxLength } });
  at("chars_in_window = set()");
  for (let i = 0; i < chars.length; i++) {
    right = i;
    const c = chars[right];
    at("current_char = s[right]");
    while (seen.has(c)) {
      at("while current_char in");
      seen.delete(chars[left]);
      at("chars_in_window.remove");
      left += 1;
      at("left += 1");
    }
    seen.add(c);
    at("chars_in_window.add");
    if (right - left + 1 > maxLength) best = [left, right + 1];
    maxLength = Math.max(maxLength, right - left + 1);
    at("max_length = max(");
  }
  at("return max_length");
  return steps;
};

// curr, prev and temp are node indexes, or null. Nodes below `flipped` already point left.
export const reverse = (values) => {
  const steps = [];
  let prev = null;
  let curr = values.length ? 0 : null;
  let temp;
  let flipped = 0;
  const name = (i) => (i === undefined ? undefined : i === null ? "None" : `node ${values[i]}`);
  const at = (line) => steps.push({ line, prev, curr, temp, flipped, vars: { prev: name(prev), curr: name(curr), next_temp: name(temp) } });
  at("prev = None");
  while (curr !== null) {
    at("while curr is not None");
    temp = curr + 1 < values.length ? curr + 1 : null;
    at("next_temp = curr.next");
    flipped = curr + 1;
    at("curr.next = prev");
    prev = curr;
    at("prev = curr");
    curr = temp;
    at("curr = next_temp");
  }
  at("return prev");
  return steps;
};

// The test cases written in my files.
export const PRESETS = {
  water: [
    ["Standard case", "1,8,6,2,5,4,8,3,7"],
    ["Two lines, same height", "1,1"],
    ["All zeros", "0,0"],
    ["Decreasing", "5,4,3,2,1"],
    ["Increasing", "1,2,3,4,5"],
    ["Short middle", "2,1,2"],
    ["U-shape", "3,2,1,3"],
    ["Wide gap", "7,0,0,0,7"],
    ["Two tall ends", "10,1,10"],
  ],
  substring: ["abcabcbb", "bbbbb", "pwwkew", "", " ", "au", "dvdf", "abca", "abcdefg", "apple", "tmmzuxt"].map((s) => [s === "" ? "empty" : s === " " ? "one space" : s, s]),
  reverse: [
    ["Standard case", "1,2,3,4,5"],
    ["Two nodes", "1,2"],
    ["Empty list", ""],
    ["Single node", "1"],
    ["Three nodes", "10,20,30"],
    ["Already decreasing", "5,4,3,2,1"],
  ],
};
