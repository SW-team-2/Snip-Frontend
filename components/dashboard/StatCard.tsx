import { Card } from "@/components/ui/Card";

interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <Card title={label}>
      <p className="text-3xl font-semibold">{value}</p>
    </Card>
  );
}
