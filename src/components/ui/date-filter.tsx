import { Select } from "@/components/ui/select";

type DateFilterProps = {
  year: string;
  month: string;
  onYearChange: (year: string) => void;
  onMonthChange: (month: string) => void;
};

const years = [2083, 2082, 2081, 2080, 2079];
const months = [
  "Baisakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

function DateFilter({ year, month, onYearChange, onMonthChange }: DateFilterProps) {
  return (
    <>
      <Select
        value={year}
        onChange={(event) => onYearChange(event.target.value)}
        aria-label="Select year"
        className="w-full sm:w-[118px]"
      >
        <option value="">All years</option>
        {years.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>

      <Select
        value={month}
        onChange={(event) => onMonthChange(event.target.value)}
        aria-label="Select month"
        className="w-full sm:w-[160px]"
      >
        <option value="">All months</option>
        {months.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    </>
  );
}

export { DateFilter };
