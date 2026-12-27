import { FileUp } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/ui';
import type { ButtonProps } from '@/ui';

/** The button that lets the visitor choose a PGN file. */
export function OpenFile({
  label,
  onFile,
  ...look
}: { label: string; onFile: (file: File) => void } & Pick<ButtonProps, 'variant' | 'size'>) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button icon={<FileUp />} onClick={() => picker.current?.click()} {...look}>
        {label}
      </Button>
      {/* No `accept`: an iPhone does not know what a .pgn file is, and would show it in grey
          and not let it be chosen whatever is written there. The text tells what it is. */}
      <input
        ref={picker}
        type="file"
        hidden
        aria-label={label}
        onChange={(event) => {
          const [file] = event.target.files ?? [];
          event.target.value = ''; // So that the same file can be chosen again.
          if (file) onFile(file);
        }}
      />
    </>
  );
}
