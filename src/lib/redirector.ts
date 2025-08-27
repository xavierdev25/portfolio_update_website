export function redirectTo404(): void {
  if (typeof window !== "undefined" && window.location.pathname !== "/404") {
    window.history.replaceState(null, "", "/404");
  }
}
