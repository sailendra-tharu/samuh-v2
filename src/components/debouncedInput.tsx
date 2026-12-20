import { useEffect, useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";

type DebouncedInputProps = Omit<ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  debounce?: number;
};

function DebouncedInput({ value, onChange, debounce = 300, ...props }: DebouncedInputProps) {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (inputValue !== value) onChange(inputValue);
    }, debounce);
    return () => window.clearTimeout(timeoutId);
  }, [inputValue, value, debounce, onChange]);

  return (
    <Input
      {...props}
      value={inputValue}
      onChange={(event) => setInputValue(event.target.value)}
    />
  );
}

export default DebouncedInput;
