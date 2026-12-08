export function bump(): number {
  return 1;
}

export function Counter() {
  return <button whenPressed={bump}>+1</button>;
}
