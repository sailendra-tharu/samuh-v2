import { Controller } from 'react-hook-form';

export function ControllerField({ name, control, label, rules, ...props }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <div style={{ marginBottom: '1rem' }}>
          {label && <label style={{ display: 'block' }}>{label}</label>}
          <input
            {...field}
            {...props}
            style={{
              padding: '8px',
              border: error ? '1px solid red' : '1px solid #ccc',
            }}
          />
          {error && (
            <span style={{ color: 'red', fontSize: '12px' }}>
              {error.message || 'This field is required'}
            </span>
          )}
        </div>
      )}
    />
  );
}
