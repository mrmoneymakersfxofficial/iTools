"use client";

import dynamic from "next/dynamic";

const ProductQuickView = dynamic(
  () => import("@/components/product/ProductQuickView").then((m) => ({ default: m.ProductQuickView })),
  { ssr: false }
);

const IToolsAssistant = dynamic(
  () => import("@/components/layout/IToolsAssistant").then((m) => ({ default: m.IToolsAssistant })),
  { ssr: false }
);

const CompareBarAndModal = dynamic(
  () => import("@/components/product/CompareBarAndModal").then((m) => ({ default: m.CompareBarAndModal })),
  { ssr: false }
);

export function DynamicClientWidgets() {
  return (
    <>
      <ProductQuickView />
      <CompareBarAndModal />
      <IToolsAssistant />
    </>
  );
}
