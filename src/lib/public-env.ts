export function getStoreName() {
  return process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "ElectroMart";
}
