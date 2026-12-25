/** Reviews that carry a real name. A blank name or "Anonymous" is left out, never deleted. */
export function namedReviews<T extends { name: string | null }>(reviews: T[]) {
  return reviews.filter((r) => {
    const name = r.name?.trim() ?? "";
    return name !== "" && !/^anonymous\b/i.test(name);
  });
}
