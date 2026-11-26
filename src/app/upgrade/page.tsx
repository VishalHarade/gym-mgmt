import UpgradeForm from "@/components/UpgradeForm";

export default async function UpgradePage({
  searchParams,
}: {
  searchParams: Promise<{ memberId?: string; phone?: string }>;
}) {
  const params = await searchParams;
  return <UpgradeForm initialMemberId={params.memberId ?? ""} initialPhone={params.phone ?? ""} />;
}