import { useState, useEffect, useRef, type CSSProperties } from 'react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  style?: CSSProperties;
  placeholder?: string;
}

export default function DraftInput({ value, onChange, style, placeholder }: Props) {
  const [local, setLocal] = useState(value ?? '');
  const lastExternal = useRef(value ?? '');

  useEffect(() => {
    if (value !== lastExternal.current) {
      lastExternal.current = value ?? '';
      setLocal(value ?? '');
    }
  }, [value]);

  return (
    <input
      value={local}
      onChange={e => setLocal(e.target.value)}
      onBlur={e => {
        if (e.target.value !== lastExternal.current) {
          lastExternal.current = e.target.value;
          onChange(e.target.value);
        }
      }}
      placeholder={placeholder ?? ''}
      style={style}
    />
  );
}
