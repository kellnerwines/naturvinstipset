// Kopplingen mellan en recension och dess vin (reviewOf) läses också från data/blogs.json,
// så att den gäller direkt efter en deploy, även för inlägg som redan ligger i Blob.

import fileBlogs from "../data/blogs.json";
import type { BlogPost } from "./blob";

const REVIEW_OF = new Map(
  (fileBlogs as BlogPost[]).filter((b) => b.reviewOf).map((b) => [b.id, b.reviewOf!]),
);

export const reviewOf = (b: BlogPost): string | undefined => b.reviewOf || REVIEW_OF.get(b.id);
