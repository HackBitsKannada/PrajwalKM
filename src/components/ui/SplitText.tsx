import { Fragment } from "react";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
}

/**
 * Renders text as masked words so useReveal can slide them up one by one.
 * Screen readers get the full text through aria-label; the split words are hidden from them.
 */
export default function SplitText({ text, as = "h2", id, className }: SplitTextProps) {
  const Tag = as;
  const words = text.split(" ");

  return (
    <Tag id={id} className={className} aria-label={text} data-split>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span aria-hidden="true" className="split-word">
            <span className="split-inner">{word}</span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
