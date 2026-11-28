import "server-only";

import { draftMode } from "next/headers";
import { client } from "../client";
import { serverClient } from "../client.server";

export async function sanityFetch<QueryResponse>({
  query,
  params = {},
  revalidate = 0,
  tags = ["sanity"],
}: {
  query: string;
  params?: any;
  revalidate?: number | false;
  tags?: string[];
}): Promise<QueryResponse> {
  const isDraftMode = (await draftMode()).isEnabled;

  if (isDraftMode) {
    try {
      return await serverClient.fetch<QueryResponse>(query, params, {
        stega: true,
        perspective: "previewDrafts",
        useCdn: false,
      });
    } catch (draftError) {
      console.warn("[sanityFetch] Draft preview failed, falling back to published content:", draftError);
    }
  }

  return client.fetch<QueryResponse>(query, params, {
    useCdn: false,
    next: {
      revalidate: revalidate === false ? false : revalidate,
      tags,
    },
  });
}
