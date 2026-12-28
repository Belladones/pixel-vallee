export const prices = [60, 100, 80, 40];
export function toggleDecoration(state, index) {
  if (!Object.hasOwn(prices, index) || !Number.isInteger(index)) return false;
  if (!state.owned[index]) {
    const price = prices[index];
    if (state.money < price) return false;
    state.money -= price;
    state.owned[index] = true;
  }
  state.on[index] = !state.on[index];
  return true;
}
export function moveMission(task, status, state) {
  if (task.status === status) return "unchanged";
  task.status = status;
  if (status !== 2 || task.paid) return "moved";
  task.paid = true;
  state.money += 20;
  state.joy = Math.min(100, state.joy + 20);
  return "rewarded";
}
