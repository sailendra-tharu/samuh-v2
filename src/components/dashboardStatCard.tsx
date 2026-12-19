import type { LucideIcon } from "lucide-react";
import Text from "@/components/text";

interface DashboardStatCardProps {
    icon: LucideIcon;
    value: number | string;
    label: string;
    change?: number;
    iconContainerClassName?: string;
}

function DashboardStatCard({
    icon: Icon,
    value,
    label,
    change,
    iconContainerClassName = "bg-emerald-200/80 text-brand",
}: DashboardStatCardProps) {
    const isDecreased = (change ?? 0) < 0;

    return (
        <article
            aria-label={`${value} ${label}`}
            className="relative isolate flex min-h-[96px] w-full items-center gap-3.5 overflow-hidden rounded-[16px] border border-gray-200 bg-transparent px-4 py-3 shadow-md"
        >
            <span className={`relative z-10 grid size-[50px] shrink-0 place-items-center rounded-full ${iconContainerClassName}`}>
                <Icon aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </span>

            <div className="relative z-10 min-w-0 flex-1 self-center text-left flex flex-col gap-1">
                <Text size="2xl" weight="medium" className="leading-none text-heading">
                    {value}
                </Text>
                <Text
                    size="sm"
                    weight="normal"
                    className="whitespace-nowrap leading-none text-primary"
                >
                    {label}
                </Text>
            </div>

            {change !== undefined && (
                <Text
                    size="xs"
                    weight="semibold"
                    className={`absolute top-[25px] right-5 z-10 ${isDecreased ? "text-red-600" : "text-emerald-600"}`}
                >
                    {isDecreased ? "▼" : "▲"} {change > 0 ? `+${change}` : change}
                </Text>
            )}
        </article>
    );
}

export default DashboardStatCard;