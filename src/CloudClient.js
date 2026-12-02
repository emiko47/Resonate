// The course app uses browser storage only.
export const cloudEnabled = false;
export const cloud = null;
export function checked(result) {
  if (result.error) throw result.error;
  return result.data;
}
