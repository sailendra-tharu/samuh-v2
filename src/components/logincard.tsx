import Text from "./text";

type FeatureCardProps = {
    icon: React.ElementType;
    title: string;
};

function LoginCard({
    icon: Icon,
    title,
}: FeatureCardProps) {
    return (
        <div className="flex min-h-[90px] w-[148px] flex-col items-center justify-center gap-[5px] rounded-[15px] border border-white/75 bg-white/70 text-center text-heading shadow-[0_5px_14px_rgba(0,94,58,0.12)]">
            <Icon
                className="size-[29px] text-brand-accent"
                aria-hidden="true"
            />

            <Text size="sm" className="leading-[1.2]">
                {title}
            </Text>
        </div>
    );
}

export default LoginCard;