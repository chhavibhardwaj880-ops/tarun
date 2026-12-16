interface RichTextRendererProps {
  content: string;
}

type Block =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'p'; text: string };

function parseEditorialBlocks(raw: string): Block[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'list', items: [...listBuffer] });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
    } else if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
    } else if (line.startsWith('> ')) {
      flushList();
      blocks.push({ type: 'quote', text: line.slice(2).trim() });
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();
  return blocks;
}

export function RichTextRenderer({ content }: RichTextRendererProps) {
  const blocks = parseEditorialBlocks(content);
  let firstParagraphSeen = false;

  return (
    <div className="space-y-6 text-[16px] leading-[1.78] text-[#2A313D]">
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={index}
              className="pt-4 font-display text-2xl font-medium tracking-tight text-[#141923] md:text-[1.75rem]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === 'h3') {
          return (
            <h3
              key={index}
              className="pt-2 font-display text-xl font-medium text-[#141923]"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={index}
              className="my-8 border-y border-[#E4E2DC] py-6 text-center font-display text-2xl font-normal italic leading-snug text-[#183153] md:text-[1.65rem]"
            >
              “{block.text}”
            </blockquote>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={index} className="space-y-3 pl-5 text-[#2A313D] marker:text-[#8C2D2D]">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="list-disc leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        const isFirst = !firstParagraphSeen;
        firstParagraphSeen = true;

        return (
          <p key={index} className={isFirst ? 'editorial-dropcap' : ''}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
