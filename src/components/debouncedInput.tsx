import { useEffect, useState, type ComponentProps } from "react";

type DebouncedInputProps = Omit<ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  debounce?: number;
};

function DebouncedInput({ value, onChange, debounce = 300, ...props }: DebouncedInputProps) {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onChange(inputValue), debounce);
    return () => window.clearTimeout(timeoutId);
  }, [inputValue, debounce, onChange]);

  return (
    <input
      {...props}
      value={inputValue}
      onChange={(event) => setInputValue(event.target.value)}
    />
  );
}

export default DebouncedInput;
