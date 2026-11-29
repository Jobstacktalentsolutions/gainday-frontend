import { cn } from "@/lib/utils";

interface Props {
    value: string | undefined;
    buckets: string[];
    onChange: (bucket: string) => void;
    ariaLabel: string;
    className?: string;
    /** Shows the chosen bucket as a chip instead of a picker (review pages). */
    readOnly?: boolean;
}

/** One colour per bucket, in order. Bucket names are free text, so colour comes from position, not name. */
const BUCKET_TONES = [
    "bg-primary-50 text-primary-700 ring-primary-200",
    "bg-success-50 text-success-700 ring-success-200",
    "bg-warning-50 text-warning-700 ring-warning-200",
    "bg-error-50 text-error-700 ring-error-200",
    "bg-neutral-100 text-neutral-700 ring-neutral-200",
];

const CHIP_BASE = "inline-flex max-w-full items-center truncate rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset";

// The bucket picker shared by the standalone classification list and by table rows that take
// the choice inline. A chosen bucket shows as a coloured chip; the picker sits on top of it, invisible,
// so clicking the chip still opens the choice and the select keeps its label for screen readers.
const BucketSelect = ({ value, buckets, onChange, ariaLabel, className, readOnly }: Props) => {
    const index = value === undefined ? -1 : buckets.indexOf(value);
    const tone = BUCKET_TONES[(index < 0 ? BUCKET_TONES.length - 1 : index) % BUCKET_TONES.length];

    if (readOnly) {
        return <span className={cn(CHIP_BASE, tone, className)}>{index < 0 ? "-" : value}</span>;
    }

    const options = (
        <>
            <option value="" disabled>
                Choose a bucket
            </option>
            {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>
                    {bucket}
                </option>
            ))}
        </>
    );

    if (index < 0) {
        return (
            <select
                aria-label={ariaLabel}
                value=""
                onChange={(event) => onChange(event.target.value)}
                className={cn(
                    "w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-700 outline-none focus:border-primary-500",
                    className
                )}
            >
                {options}
            </select>
        );
    }

    return (
        <span className={cn("relative inline-flex max-w-full rounded-full focus-within:ring-2 focus-within:ring-primary-500", className)}>
            <span aria-hidden="true" className={cn(CHIP_BASE, tone)}>{value}</span>
            <select
                aria-label={ariaLabel}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
            >
                {options}
            </select>
        </span>
    );
};

export default BucketSelect;
