import { Field, inputClass } from "@/components/FormControls";

export type AiProvider = "local" | "deepseek" | "kimi" | "doubao";

type AiProviderSelectProps = {
  value: AiProvider;
  onChange: (value: AiProvider) => void;
};

export function AiProviderSelect({ value, onChange }: AiProviderSelectProps) {
  return (
    <Field label="生成方式">
      <select
        className={inputClass}
        value={value}
        onChange={(event) => onChange(event.target.value as AiProvider)}
      >
        <option value="local">本地规则生成</option>
        <option value="deepseek">DeepSeek AI</option>
        <option value="kimi">Kimi AI</option>
        <option value="doubao">豆包 AI</option>
      </select>
    </Field>
  );
}
