"use client";

export const dynamic = "force-dynamic";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AgentAliasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  useEffect(() => {
    router.replace(`/dashboard/${id}`);
  }, [id, router]);

  return null;
}